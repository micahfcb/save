/** Two taps raise the bath, a toy sloop crosses the foam, and its crew pulls the stopper. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { clamp, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const TAPS: readonly V3[] = [[-6.55, 0, 4.4], [6.55, 0, 4.4]];
export const SLIP: V3 = [5.4, 0, 3.5];
export const STOPPER: V3 = [3.2, 0, -6.14];
export const CHANNEL: readonly V3[] = [[2.7, 0, 2.73], [-.42, 0, .43], [-3.73, 0, -1.39], [-.42, 0, -3.92], [3.18, 0, -5.21]];
const FOAM: readonly V3[] = [[.02, 0, -1.62], [-4.79, 0, -3.09], [1.36, 0, -6.48]];
const HAUL: V3 = [5.28, 0, -4.65];
const TOP = 1.18, SMALL = .47, DRAIN = 3.1, REACH = 1.40;
const GATE_REACH = [1.01, 1.02, .98, .96, .98];
const TWIST = 2 * Math.PI;
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["idle", "move", "cheer", "swapIn"]);
const FIRST_GATE = 5, FIRST_FOAM = FIRST_GATE + CHANNEL.length, FIRST_DUCK = FIRST_FOAM + FOAM.length;
type Part = NonNullable<Boss["parts"]>[number];

const boss = (w: World) => w.state.boss!;
const boat = (b: Boss) => b.parts![2];
const plug = (b: Boss) => b.parts![3];
const guidePart = (b: Boss) => b.parts![4];
const gate = (b: Boss, i: number) => b.parts![FIRST_GATE + i];
const part = (id: string, pos: V3, act = "ready"): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur: 0 });
}

const ellipse = (p: V3) => hyp(p[0] / 9, (p[2] + 1.5) / 7.56);

function stayAfloat(p: V3): void {
  const k = ellipse(p) / .962;
  if (k <= 1) return;
  p[0] /= k;
  p[2] = (p[2] + 1.5) / k - 1.5;
}

function reset(w: World, b: Boss): void {
  const taps = b.stage === 1 ? 0 : 2;
  const passed = b.stage === 3 ? 2 : 0;
  Object.assign(b.x, { taps, gate: passed, water: taps ? 1 : 0, clock: 0, hold: 0, press: 0, input: Number(w.held.grab),
    pull: 0, fromX: 0, fromZ: 0, demo: 0, actor: active(w).id });
  b.pos = [0, b.x.water * TOP, -6.6];
  b.heading = Math.PI;
  b.size = 1;
  b.parts = [
    ...TAPS.map(p => part("tap", p, taps ? "open" : "ready")),
    part("boat", passed ? CHANNEL[passed - 1] : SLIP),
    part("plug", STOPPER), part("guide", TAPS[0], "off"),
    ...CHANNEL.map(p => part("pad", p, "off")), ...FOAM.map(p => part("pad", p, "off")),
  ];
  for (let i = 0; i < 6; i++) b.parts.push(part("duck", [0, 0, 0], i === 0 || taps ? "float" : "off"));
  go(b, taps ? "sail" : "taps");
  updateBath(b);
  showGuide(b);
}

const fit = (u: Body) => isFit(u) && u.carries === undefined && FREE.has(u.act);

function walkHero(w: World, b: Boss, u: Body, input: Input): void {
  const [x, z] = input.move, length = hyp(x, z);
  const moving = fit(u) && b.act !== "deflate" && length > HERO.deadZone;
  const divisor = moving ? Math.max(1, length) : Infinity;
  const c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / divisor, vz = (x * s - z * c) / divisor;
  const speed = b.x.hold === 1 ? 5.28 : b.x.hold === 2 ? 4.67 : HERO.speed;
  walk(w, u, vx, vz, speed, moving ? HERO.accel : HERO.brake);
  if (!fit(u)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(vx, vz), HERO.turn * STEP);
  const act = moving ? "move" : "idle";
  if (act !== u.act && (u.act === "move" || u.act === "idle" || (u.dur && u.t >= u.dur))) setAct(u, act);
}

function liveTap(b: Boss): Part | null {
  return b.x.taps < 2 ? b.parts![b.x.taps] : null;
}

function reachedTap(b: Boss, u: Body): Part | undefined {
  return b.parts!.slice(0, 2).find(p => p.act === "ready" && flatDist(p.pos, u.pos) <= REACH);
}

function open(w: World, b: Boss, tap: Part): void {
  mark(tap, "open");
  b.x.taps++;
  tell(w, "tap", tap.pos);
  go(b, b.x.taps === 2 ? "fill" : "taps");
}

function canBoard(b: Boss, u: Body): boolean {
  return b.act === "sail" && flatDist(u.pos, boat(b).pos) <= REACH;
}

function canPull(b: Boss, u: Body): boolean {
  return b.act === "plug" && b.x.water > .96 && flatDist(u.pos, plug(b).pos) <= REACH;
}

function progressChannel(b: Boss): void {
  const visible = ["sail", "plug", "pull"].includes(b.act);
  for (let i = 0; i < CHANNEL.length; i++) {
    const p = gate(b, i), [x, , z] = CHANNEL[i];
    const drift = i < 2 ? 0 : Math.sin(b.x.clock * (1.27 + .079 * i) + i) * (.58 + .12 * (i - 2));
    if (i >= b.x.gate) p.pos = [x + drift, b.x.water * TOP, z + .30 * drift];
    else p.pos[1] = b.x.water * TOP;
    const current = i === b.x.gate && b.act === "sail", onCourse = b.stage === 2 ? i < 2 : i >= 2;
    const shown = visible && !current && (onCourse || i < b.x.gate);
    mark(p, !shown ? "off" : i < b.x.gate ? "used" : "ready");
  }
  for (let i = 0; i < FOAM.length; i++) {
    const p = b.parts![FIRST_FOAM + i], [x, , z] = FOAM[i];
    const sway = b.x.clock * (.88 + .12 * i) + i * 2.12;
    p.pos = [x + Math.sin(sway) * .66, b.x.water * TOP, z + Math.cos(sway) * .38];
    mark(p, visible && b.stage === 3 ? "foam" : "off");
  }
}

function letGo(b: Boss): void {
  b.x.hold = 0;
  if (b.act === "sail") mark(boat(b), "ready");
  if (b.act === "pull") {
    mark(plug(b), "ready");
    go(b, "plug");
  }
}

function clearFoam(b: Boss, p: Part): void {
  if (b.stage !== 3) return;
  for (let i = 0; i < FOAM.length; i++) {
    const f = b.parts![FIRST_FOAM + i];
    const dx = p.pos[0] - f.pos[0], dz = p.pos[2] - f.pos[2], d = hyp(dx, dz);
    if (d >= .86) continue;
    const push = Math.min(.15, .86 - d);
    p.pos[0] += d > .001 ? dx * push / d : push;
    p.pos[2] += d > .001 ? dz * push / d : 0;
  }
}

function sail(w: World, b: Boss, u: Body): void {
  const p = boat(b);
  if (!b.x.hold && b.x.press && canBoard(b, u)) {
    b.x.hold = 1;
    mark(p, "held");
    tell(w, "board", p.pos);
  }
  if (!b.x.hold) return;
  const dx = u.pos[0] - p.pos[0], dz = u.pos[2] - p.pos[2], d = hyp(dx, dz);
  if (!b.x.input || !fit(u) || d > 2.29) {
    letGo(b);
    return;
  }
  if (d > .028) {
    const move = Math.min(1, 6.8 * STEP / d);
    p.pos[0] += dx * move;
    p.pos[2] += dz * move;
    p.heading = turnTo(p.heading, headingOf(dx, dz), 8.5 * STEP);
    clearFoam(b, p);
    stayAfloat(p.pos);
  }
  const next = gate(b, b.x.gate);
  if (flatDist(next.pos, p.pos) > GATE_REACH[b.x.gate]) return;
  b.x.gate++;
  mark(next, "used");
  tell(w, "gate", next.pos);
  if (b.x.gate === 2) b.stage = 3;
  if (b.x.gate === CHANNEL.length) {
    b.x.hold = 0;
    mark(p, "moored");
    go(b, "plug");
  }
}

function grip(w: World, b: Boss, u: Body): void {
  b.x.hold = 2;
  b.x.fromX = u.pos[0];
  b.x.fromZ = u.pos[2];
  b.x.pull = 0;
  mark(plug(b), "held");
  go(b, "pull");
  tell(w, "plug", plug(b).pos);
}

const HAUL_X = HAUL[0] - STOPPER[0], HAUL_Z = HAUL[2] - STOPPER[2];
const HAUL_LENGTH = hyp(HAUL_X, HAUL_Z);

function pull(w: World, b: Boss, u: Body): void {
  if (!b.x.input || !fit(u) || flatDist(u.pos, STOPPER) > 4.12) {
    letGo(b);
    tell(w, "miss", plug(b).pos);
    return;
  }
  const dx = u.pos[0] - b.x.fromX, dz = u.pos[2] - b.x.fromZ;
  const progress = clamp((dx * HAUL_X + dz * HAUL_Z) / HAUL_LENGTH / 1.33, 0, 1);
  b.x.pull += clamp(progress - b.x.pull, -3.8 * STEP, 4.8 * STEP);
  if (b.x.pull < .94) return;
  b.x.hold = 0;
  b.x.pull = 1;
  mark(plug(b), "open");
  mark(guidePart(b), "off");
  b.x.drainX = b.pos[0] - STOPPER[0];
  b.x.drainZ = b.pos[2] - STOPPER[2];
  go(b, "drain", DRAIN);
  tell(w, "drain", plug(b).pos);
}

function showGuide(b: Boss): void {
  const p = guidePart(b);
  const point = b.act === "taps" ? liveTap(b)?.pos : b.act === "sail" ? b.x.hold ? gate(b, b.x.gate).pos : boat(b).pos
    : b.act === "plug" ? plug(b).pos : b.act === "pull" ? HAUL : undefined;
  mark(p, point ? "ready" : "off");
  if (point) p.pos = b.act === "pull" ? [point[0], b.x.water * TOP, point[2]] : at(point);
}

function updateBath(b: Boss): void {
  const t = b.act === "drain" ? Math.min(1, b.t / b.dur) : Number(b.act === "deflate");
  const h = b.x.water * TOP;
  boat(b).pos[1] = h;
  plug(b).pos[1] = .47 * b.x.water + (plug(b).act === "open" ? .95 : .95 * b.x.pull);
  for (let i = 0; i < 6; i++) {
    const p = b.parts![FIRST_DUCK + i];
    const radius = (1 - t) * (.84 + .79 * i);
    const spin = b.x.clock * .31 + i * TWIST / 6 + t * (8.6 + .26 * i);
    const x = STOPPER[0] - (3.38 - .54 * i) * (1 - t) + Math.cos(spin) * radius;
    const z = STOPPER[2] + (4.19 - .33 * i) * (1 - t) + Math.sin(spin) * radius;
    p.pos = [x, h + Math.sin(spin * 1.9) * .043 * b.x.water, z];
    p.heading = spin - Math.PI * .5;
    stayAfloat(p.pos);
    const afloat = b.x.water >= .09 + .127 * i || b.act === "drain" && t < .86 + .021 * i;
    mark(p, afloat ? "float" : "off");
  }
  progressChannel(b);
}

function raise(w: World, b: Boss, u: Body): void {
  const want = b.x.taps === 2 ? 1 : b.x.taps === 1 ? .53 : 0;
  b.x.water = Math.min(want, b.x.water + .61 * STEP);
  if (!b.x.demo && b.act === "fill" && b.x.water >= 1) {
    b.stage = 2;
    go(b, "sail");
    tell(w, "water", boat(b).pos);
  }
  if (b.act !== "drain" && b.act !== "deflate") {
    const h = b.x.clock * .75;
    b.pos = [Math.sin(h) * 1.01, TOP * b.x.water, -6.35 + Math.sin(h * .66) * .53];
    if (flatDist(b.pos, u.pos) > .35) b.heading = turnTo(b.heading, headingOf(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]), 6 * STEP);
  }
}

function swirl(w: World, b: Boss): void {
  const t = Math.min(1, b.t / DRAIN), r = (1 - t) * hyp(b.x.drainX, b.x.drainZ);
  const spin = Math.atan2(b.x.drainZ, b.x.drainX) + t * 8.6;
  b.x.water = (1 - t) ** 1.24;
  b.pos = [STOPPER[0] + r * Math.cos(spin), TOP * b.x.water, STOPPER[2] + r * Math.sin(spin)];
  b.heading = spin;
  if (t >= 1) {
    go(b, "deflate", 1.26);
    tell(w, "deflate");
  }
}

export const admiral: BossRules = {
  intro: 6.45,
  progress: ["tap", "water", "board", "gate", "plug", "drain"],
  create(w, stage) {
    const b: Boss = { id: "admiral", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage,
      act: "enter", t: 0, dur: .76, size: 1, solid: 0, x: { ...aidX() } };
    reset(w, b);
    go(b, "enter", .76);
    return b;
  },
  begin(w) {
    reset(w, boss(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && ["boss", "bossIntro"].includes(w.state.phase) && !DONE.has(boss(w).act);
    },
    input(w, input, _attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = boss(w), down = Number(!!input.grab);
      b.x.press = Number(down && !b.x.input);
      b.x.input = down;
      if (!b.x.hold && (swap || input.pick != null)) {
        const next = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (next && next.id !== w.state.active && fit(next)) play(w, next);
      }
      walkHero(w, b, active(w), input);
    },
    buttons(w) {
      const b = boss(w), u = active(w);
      if (w.state.phase !== "boss" || !fit(u)) return;
      if (b.x.hold || b.act === "taps" && reachedTap(b, u) || canBoard(b, u) || canPull(b, u))
        w.state.grabs = "grab";
    },
    floor(w, u) {
      return u.side === "hero" && ellipse(u.pos) < 1 ? TOP * boss(w).x.water : 0;
    },
  },
  step(w) {
    const b = boss(w);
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
    b.x.clock += STEP;
    if (w.state.phase === "bossIntro") {
      const mate = teacherOf(w), tap = liveTap(b);
      if (!mate || w.state.brief || b.stage !== 1) return;
      if (b.act === "enter" && b.t >= b.dur) {
        b.x.demo = 1;
        go(b, "taps");
        tell(w, "land");
      }
      if (b.x.demo && b.x.taps === 0 && tap && flatDist(mate.pos, tap.pos) <= REACH) open(w, b, tap);
      raise(w, b, mate);
      updateBath(b);
      showGuide(b);
      return;
    }
    const u = active(w);
    if (b.x.actor !== u.id) {
      letGo(b);
      b.x.actor = u.id;
    }
    if (b.act === "drain") swirl(w, b);
    else if (b.act === "deflate") {
      b.size = 1 - (1 - SMALL) * Math.min(1, b.t / b.dur);
      if (b.t >= b.dur) {
        go(b, "dizzy");
        b.solid = 1;
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
    } else {
      const tap = b.act === "taps" && b.x.press && fit(u) ? reachedTap(b, u) : undefined;
      if (tap) {
        if (tap === liveTap(b)) open(w, b, tap);
        else tell(w, "miss", tap.pos);
      }
      else if (b.act === "sail") sail(w, b, u);
      else if (b.x.press && fit(u) && canPull(b, u)) grip(w, b, u);
      else if (b.act === "pull") pull(w, b, u);
      if (b.act !== "pull" && b.act !== "drain" && b.x.pull > 0) b.x.pull = Math.max(0, b.x.pull - STEP * 2.4);
      if (b.act !== "drain") raise(w, b, u);
    }
    updateBath(b);
    showGuide(b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) { boss(w).heading = heading; },
  across(w) {
    const b = boss(w);
    return w.state.phase === "bossIntro" && b.stage === 1 && !w.state.brief && b.x.taps === 0 ? TAPS[0] : null;
  },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) { boss(w).size = SMALL; go(boss(w), "flying"); },
  plopped(w) { go(boss(w), "dizzy"); },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - 2 * d.nx, 0, d.z - 2 * d.nz];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo || guidePart(b).act === "off") return null;
    const hint = b.act === "taps" ? b.x.taps ? "admiral-cold" : "admiral-hot"
      : b.act === "sail" ? b.x.hold ? "admiral-steer" : "admiral-board"
      : b.act === "plug" ? "admiral-pull" : "admiral-haul";
    return { hint, at: guidePart(b).pos, first: true };
  },
};
