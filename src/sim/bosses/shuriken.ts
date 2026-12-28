/** Send the folded stars through the bamboo and onto the lantern doors. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { clamp, dirX, dirZ, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules, Bulk } from "./boss.ts";

export const STAR_DOORS: V3[] = [[0, 1.65, -9.9], [6.15, 1.65, -10.8], [-6.15, 1.65, -10.8]];
export const STAR_HOME: V3 = [0, 0.56, 5.65];
const SCREENS: V3[][] = [[[-4.4, 0, -0.1]], [[-3, 0, -1.1]], [[-4.35, 0, 0.25], [0.2, 0, -5.1]]];
const SCREEN_A = 3, GUIDE = 5, PIN_A = 6, LIVE = 9, SPEED = 14.8, HALF = 1.205;
const SLIDE = 1.35, PERIOD = 1.14, CATCH = 1.04, PIVOT_REACH = 1.48, SMALL = 0.46;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["idle", "move", "cheer", "swapIn", "kick"]);
const bOf = (w: World) => w.state.boss!;
const star = (b: Boss) => b.parts![LIVE];
const door = (b: Boss) => b.parts![b.stage - 1];
const screen = (b: Boss, i: number) => b.parts![SCREEN_A + i];
const tell = (w: World, what: string, pos: V3 = bOf(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: bOf(w).stage });

type Part = NonNullable<Boss["parts"]>[number];
type Hit = { index: number; t: number; nx: number; nz: number };
const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}
function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function setGuide(b: Boss, pos: V3, act: string): void {
  const guide = b.parts![GUIDE];
  guide.pos = at(pos);
  mark(guide, act);
}
function canPlay(u: Body): boolean {
  return isFit(u) && u.carries === undefined && FREE.has(u.act);
}
function pivotPad(b: Boss, i: number): V3 {
  const [x, , z] = screen(b, i).pos;
  return [x, 0, z + 1.91];
}
function kickHeading(b: Boss): number {
  return headingOf(screen(b, 0).pos[0] - STAR_HOME[0], screen(b, 0).pos[2] - STAR_HOME[2]);
}
function kickPad(b: Boss): V3 {
  const h = kickHeading(b);
  return [STAR_HOME[0] - dirX(h) * 2.25, 0, STAR_HOME[2] - dirZ(h) * 2.25];
}
function aligned(b: Boss): boolean {
  return b.x.mask === (1 << b.x.need) - 1;
}
function turnAt(b: Boss, u: Body): number {
  let best = PIVOT_REACH, result = -1;
  for (let i = 0; i < b.x.need; i++) {
    if (screen(b, i).act !== "open") continue;
    const d = flatDist(u.pos, pivotPad(b, i));
    if (d <= best) {
      best = d;
      result = i;
    }
  }
  return result;
}
function kickRadius(b: Boss): number {
  return b.stage === 1 && b.x.shows ? 1.62 : 1.50;
}
function canKick(b: Boss, u: Body): boolean {
  if (star(b).act !== "ready") return false;
  const x = STAR_HOME[0] - u.pos[0], z = STAR_HOME[2] - u.pos[2], d = hyp(x, z);
  return d >= 0.92 && d <= 4.16 && (flatDist(u.pos, kickPad(b)) <= kickRadius(b) || Math.abs(wrap(headingOf(x, z) - kickHeading(b))) <= 0.46);
}

function tangent(a: V3, mid: V3, c: V3): number {
  const from = Math.atan2(mid[2] - a[2], mid[0] - a[0]);
  const toward = Math.atan2(c[2] - mid[2], c[0] - mid[0]);
  return wrap(from + wrap(toward - from) / 2);
}

function setup(w: World, b: Boss): void {
  const n = b.stage - 1, route = SCREENS[n];
  Object.assign(b.x, {
    actor: active(w).id, demo: 0, pins: n, index: 0, need: route.length, mask: 0, banked: 0,
    screen: 0, clearShot: 1, ready: 0, angle0: 0, angle1: 0, clock: 0, doorX: STAR_DOORS[n][0],
    vx: 0, vz: 0, missed: 0, teach: 0, attack: 0, grip: 0, held: 0,
  });
  b.pos = n === 2 ? [0.65, 0, -7.65] : [1.27, 0, -7.48];
  b.size = 1;
  b.heading = Math.PI;
  for (let i = 0; i < STAR_DOORS.length; i++) {
    const p = b.parts![i], pin = b.parts![PIN_A + i];
    if (i >= n || p.act !== "pinned") p.pos = at(STAR_DOORS[i]);
    if (i < n && pin.act !== "pinned") pin.pos = at(p.pos);
    mark(p, i < n ? "pinned" : i === n ? "target" : "idle");
    mark(pin, i < n ? "pinned" : "off");
  }
  for (let i = 0; i < 2; i++) {
    const p = screen(b, i), center = route[i];
    if (!center) {
      mark(p, "off");
      continue;
    }
    p.pos = at(center);
    const angle = tangent(route[i - 1] ?? STAR_HOME, center, route[i + 1] ?? STAR_DOORS[n]);
    b.x[`angle${i}`] = angle;
    p.heading = wrap(angle + (i === 0 ? 0.53 : -0.52));
    mark(p, "open");
  }
  b.x.travel = flatDist(STAR_HOME, route[0]);
  for (let i = 0; i < route.length; i++) b.x.travel += flatDist(route[i], route[i + 1] ?? STAR_DOORS[n]);
  mark(star(b), "off");
  setGuide(b, pivotPad(b, 0), "pivot");
  go(b, "aim");
}

function walkHero(w: World, u: Body, input: Input): void {
  const [x, z] = input.move, d = hyp(x, z);
  const move = d > HERO.deadZone && canPlay(u);
  const size = move ? Math.max(1, d) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / size, vz = (x * s - z * c) / size;
  walk(w, u, vx, vz, HERO.speed, move ? HERO.accel : HERO.brake);
  if (!canPlay(u)) return;
  if (u.act === "kick" && u.t < u.dur) return;
  if (move) u.heading = turnTo(u.heading, headingOf(vx, vz), HERO.turn * STEP);
  const act = move ? "move" : "idle";
  if (u.act !== act) setAct(u, act);
}

function serve(w: World, b: Boss): void {
  const p = star(b);
  p.pos = [b.pos[0] + 0.34, 1.15, b.pos[2] + 0.52];
  p.heading = headingOf(STAR_HOME[0] - p.pos[0], STAR_HOME[2] - p.pos[2]);
  mark(p, "incoming", 0.71);
  go(b, "throw", 0.71);
  tell(w, "throw", p.pos);
}

function arrival(b: Boss): void {
  const p = star(b), f = Math.min(1, p.t / p.dur);
  const x = b.pos[0] + 0.34, z = b.pos[2] + 0.52;
  p.pos = [x + (STAR_HOME[0] - x) * f, 1.15 + (STAR_HOME[1] - 1.15) * f + 0.56 * Math.sin(Math.PI * f), z + (STAR_HOME[2] - z) * f];
  if (f < 1) return;
  p.pos = at(STAR_HOME);
  mark(p, "ready");
  b.x.ready = 1;
  go(b, b.stage === 3 ? "hide" : "aim");
}

function pivot(w: World, b: Boss, i: number): void {
  const p = screen(b, i);
  mark(p, "turn");
  tell(w, "turn", p.pos);
}

function settleScreens(b: Boss): void {
  for (let i = 0; i < b.x.need; i++) {
    const p = screen(b, i);
    if (p.act !== "turn") continue;
    const h = b.x[`angle${i}`];
    p.heading = turnTo(p.heading, h, 3.35 * STEP);
    if (Math.abs(wrap(p.heading - h)) >= 0.012) continue;
    p.heading = h;
    b.x.mask |= 1 << i;
    mark(p, "aligned");
  }
}

function slideDoor(b: Boss): void {
  b.x.clock += STEP;
  const p = door(b), soon = b.x.clock + b.x.travel / SPEED;
  if (b.stage === 3 && p.act !== "pinned") {
    p.pos[0] = b.x.doorX + SLIDE * Math.sin(b.x.clock * PERIOD);
    b.x.clearShot = Number(Math.abs(SLIDE * Math.sin(soon * PERIOD)) <= CATCH - 0.14);
  }
}

function startKick(w: World, b: Boss, u: Body): void {
  const p = star(b), nominal = kickHeading(b);
  const direct = headingOf(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]);
  const help = flatDist(u.pos, kickPad(b)) <= kickRadius(b);
  const h = help ? nominal : direct;
  b.x.vx = dirX(h);
  b.x.vz = dirZ(h);
  b.x.banked = b.x.index = 0;
  b.x.ready = 0;
  p.heading = h;
  mark(p, "fly", 3.3);
  u.heading = direct;
  setAct(u, "kick", 0.24);
  tell(w, "kick", p.pos);
}

function firstScreen(b: Boss, x: number, z: number, dx: number, dz: number): Hit | null {
  let hit: Hit | null = null;
  for (let i = 0; i < b.x.need; i++) {
    const p = screen(b, i), tx = Math.cos(p.heading), tz = Math.sin(p.heading);
    const nx = -tz, nz = tx, d = dx * nx + dz * nz;
    if (Math.abs(d) < 1e-7) continue;
    const x0 = x - p.pos[0], z0 = z - p.pos[2];
    const t = -(x0 * nx + z0 * nz) / d;
    const along = (x0 + dx * t) * tx + (z0 + dz * t) * tz;
    if (t > 1e-5 && t <= 1 && Math.abs(along) <= HALF + 0.16 && (!hit || t < hit.t)) hit = { index: i, t, nx, nz };
  }
  return hit;
}

function pin(w: World, b: Boss, pos: V3): void {
  const p = door(b), s = b.parts![PIN_A + b.stage - 1];
  s.pos = at(pos);
  s.heading = 0;
  mark(p, "pinned");
  mark(s, "pinned");
  mark(star(b), "off");
  if (!b.x.demo) {
    b.x.pins = b.stage;
    gotOn(b);
    calmDown(w);
  }
  setGuide(b, p.pos, "off");
  go(b, "pin", b.stage === 3 ? 1.47 : 0.86);
  tell(w, "pin", pos);
}

function miss(w: World, b: Boss): void {
  const p = star(b);
  b.x.ready = 0;
  b.x.missed++;
  mark(p, "miss", 0.49);
  go(b, "miss", 0.58);
  tell(w, "miss", p.pos);
}

function flight(w: World, b: Boss): void {
  const p = star(b), target = door(b).pos;
  let distance = SPEED * STEP;
  for (let n = 0; n < 3 && distance > 1e-6; n++) {
    const dx = b.x.vx * distance, dz = b.x.vz * distance;
    const hit = firstScreen(b, p.pos[0], p.pos[2], dx, dz);
    const t = hit?.t ?? 1;
    if (p.pos[2] > target[2] && p.pos[2] + dz * t <= target[2]) {
      const cut = (target[2] - p.pos[2]) / dz, x = p.pos[0] + dx * cut;
      p.pos = [x, target[1], target[2]];
      if (b.x.banked === b.x.need && Math.abs(x - target[0]) <= CATCH) pin(w, b, p.pos);
      else miss(w, b);
      return;
    }
    p.pos[0] += dx * t;
    p.pos[2] += dz * t;
    if (!hit) break;
    const d = b.x.vx * hit.nx + b.x.vz * hit.nz;
    b.x.vx -= 2 * d * hit.nx;
    b.x.vz -= 2 * d * hit.nz;
    p.heading = headingOf(b.x.vx, b.x.vz);
    p.pos[0] += b.x.vx * 0.003;
    p.pos[2] += b.x.vz * 0.003;
    if (hit.index === b.x.index) b.x.banked = ++b.x.index;
    tell(w, "bank", p.pos);
    distance *= 1 - t;
  }
  const origin = screen(b, b.x.need - 1).pos;
  const f = b.x.banked === b.x.need ? clamp((origin[2] - p.pos[2]) / (origin[2] - target[2]), 0, 1) : 0;
  p.pos[1] = 0.56 + 1.09 * f;
  if (p.t >= p.dur || hyp(p.pos[0], p.pos[2]) > 20.6) miss(w, b);
}

function guide(b: Boss, u: Body): void {
  const p = star(b);
  if (p.act === "fly" || b.act === "pin") return setGuide(b, u.pos, "off");
  for (let i = 0; i < b.x.need; i++) {
    if (!(b.x.mask & 1 << i)) {
      b.x.screen = i;
      return setGuide(b, pivotPad(b, i), "pivot");
    }
  }
  const behind = kickPad(b);
  const wait = flatDist(u.pos, behind) <= kickRadius(b) && (p.act !== "ready" || !b.x.clearShot);
  setGuide(b, behind, wait ? "wait" : "kick");
}

function playRound(w: World, b: Boss, u: Body): void {
  slideDoor(b);
  const p = star(b);
  const turning = turnAt(b, u);
  if (b.x.grip && turning >= 0 && p.act !== "fly") pivot(w, b, turning);
  settleScreens(b);
  if (p.act === "off" && b.act === "aim") serve(w, b);
  else if (p.act === "incoming") arrival(b);
  else if (p.act === "ready" && b.x.attack && canKick(b, u)) startKick(w, b, u);
  else if (p.act === "fly") flight(w, b);
  else if (p.act === "miss" && b.t >= b.dur) serve(w, b);
  if (b.act !== "pin") guide(b, u);
}

export const shuriken: BossRules = {
  intro: 6.55,
  progress: ["turn", "kick", "bank", "pin"],
  create(w, stage) {
    const b: Boss = {
      id: "shuriken", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.64, size: 1, solid: 0,
      x: { ...aidX() }, parts: [...STAR_DOORS.map((p) => part("door", p, "idle")), part("screen", STAR_HOME, "off"),
        part("screen", STAR_HOME, "off"), part("guide", STAR_HOME, "pivot"), ...STAR_DOORS.map((p) => part("star", p, "off")), part("star", STAR_HOME, "off")],
    };
    setup(w, b);
    go(b, "enter", 0.64);
    return b;
  },
  begin(w) {
    setup(w, bOf(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && ["boss", "bossIntro"].includes(w.state.phase) && !CLOSED.has(bOf(w).act);
    },
    input(w, input, attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = bOf(w), down = Number(!!input.grab);
      b.x.attack = Number(attack);
      b.x.grip = Number(down && !b.x.held);
      b.x.held = down;
      if (swap || input.pick != null) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && canPlay(u)) play(w, u);
      }
      walkHero(w, active(w), input);
    },
    buttons(w) {
      if (w.state.phase !== "boss") return;
      const b = bOf(w), u = active(w);
      if (!canPlay(u) || b.act === "pin") return;
      if (star(b).act !== "fly" && turnAt(b, u) >= 0) w.state.grabs = "grab";
      if (canKick(b, u)) {
        w.state.button = "kick";
        w.state.target = -2 - LIVE;
      }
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
    if (CLOSED.has(b.act) || w.state.phase === "lost") return;
    if (b.act === "pin") {
      if (b.x.demo || b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        setup(w, b);
        b.x.held = Number(w.held.grab);
      } else {
        go(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
      return;
    }
    if (w.state.phase === "bossIntro") {
      const mate = teacherOf(w);
      if (!mate || b.stage !== 1 || w.state.brief) return;
      if (b.act === "enter") {
        if (b.t < b.dur) return;
        b.x.demo = 1;
        b.x.actor = mate.id;
        tell(w, "land");
        go(b, "aim");
      }
      const i = turnAt(b, mate);
      b.x.grip = Number(i >= 0);
      b.x.attack = Number(aligned(b) && flatDist(mate.pos, kickPad(b)) <= 0.71);
      playRound(w, b, mate);
      return;
    }
    const u = active(w);
    b.x.actor = u.id;
    stepAid(w, b);
    if (b.stage === 1 && !b.x.shows && w.tune.aid > 0 && b.x.vain >= 22 && w.cheek.idle < 2) {
      beginLesson(b);
      tell(w, "teach", b.parts![GUIDE].pos);
    }
    playRound(w, b, u);
  },
  spots: () => [],
  bulks(w) {
    const b = bOf(w), out: Bulk[] = [];
    if (CLOSED.has(b.act)) return out;
    for (let i = 0; i < b.x.need; i++) {
      const p = screen(b, i);
      out.push({ x: p.pos[0], z: p.pos[2], heading: p.heading, half: HALF + 0.29, front: 0.87, back: 0.87 });
    }
    for (let i = 0; i < STAR_DOORS.length; i++) {
      const [x, , z] = b.parts![i].pos;
      out.push({ x, z, heading: 0, half: 1.73, front: 0.87, back: 0.87 });
    }
    return out;
  },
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
    return b.parts![GUIDE].act === "off" ? u.pos : b.parts![GUIDE].pos;
  },
  show(w) {
    const b = bOf(w);
    return CLOSED.has(b.act) ? [b.pos] : [b.pos, door(b).pos, b.parts![GUIDE].pos, star(b).pos];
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
    const b = bOf(w), p = b.parts![GUIDE];
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || p.act === "off") return null;
    const hint = p.act === "pivot" ? "shuriken-screen" : p.act === "wait" ? "shuriken-wait" : "shuriken-kick";
    return { hint, at: p.pos, first: true };
  },
};
