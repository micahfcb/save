/** Bowl from the last stride. The first lane needs a bank, the second an oil hook, and the third a split. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
type Board = { p: V3; h: number };
type Lane = { line: V3; mid: V3; end: V3; boards: readonly Board[]; hook: number };
const R = .59, PIN_R = .47, FALL = .67, SMALL = .49, REACH = 1.39, STRIDE = 1.34;
const MAMA: V3 = [0, 0, -11.9];
const LANES: readonly Lane[] = [
  { line: [0, 0, 7.12], mid: [-3.58, 0, 2.23], end: [1.02, 0, -4.18], hook: 0,
    boards: [{ p: [-4.4, 0, 1.88], h: 0 }, { p: [.70, 0, .54], h: 0 }] },
  { line: [-3.30, 0, 6.76], mid: [-2.58, 0, 1.8], end: [.88, 0, -6.64], hook: .58,
    boards: [{ p: [.09, 0, 1.23], h: .065 }] },
  { line: [.03, 0, 6.63], mid: [.02, 0, 1.14], end: MAMA, hook: 0,
    boards: [{ p: [-2.10, 0, 1.55], h: .06 }, { p: [2.10, 0, 1.55], h: -.06 }] },
];
const PINS: readonly V3[] = [
  [.38, 0, -3.62], [1.08, 0, -4.53], [1.62, 0, -5.22],
  [.27, 0, -5.71], [.88, 0, -6.64], [1.50, 0, -7.48],
  [-.81, 0, -9.05], [.80, 0, -9.12], [.01, 0, -9.97],
];
const NESTS: readonly V3[] = PINS.map(([x, , z], i) => [x + (i % 3 === 0 ? -.40 : i % 3 === 1 ? .40 : .06), 0, z - .35]);
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["idle", "move", "cheer", "swapIn"]);
const boss = (w: World) => w.state.boss!;
const lane = (b: Boss) => LANES[b.stage - 1];
const ball = (b: Boss) => b.parts![18];
const guide = (b: Boss) => b.parts![19];
const aim = (b: Boss, i: number) => b.parts![20 + i];
const first = (b: Boss) => (b.stage - 1) * 3;
const ready = (u: Body) => isFit(u) && FREE.has(u.act) && u.carries === undefined;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function make(id: string, pos: V3, act = "ready", heading = 0): Part {
  return { id, pos: at(pos), heading, act, t: 0, dur: 0 };
}

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act || p.dur !== dur) Object.assign(p, { act, t: 0, dur });
}

function direction(q: Lane, from = q.line): number {
  if (q.hook) return clamp((q.line[0] - from[0]) / 7.9, -.26, .26);
  return headingOf(q.mid[0] - from[0], q.mid[2] - from[2]);
}

function rack(q: Lane): V3 {
  const h = direction(q);
  return [q.line[0] - 4.52 * dirX(h), R, q.line[2] - 4.52 * dirZ(h)];
}

function setLane(w: World, b: Boss): void {
  const q = lane(b);
  Object.assign(b.x, { grabbed: 0, pressed: 0, input: Number(w.held.grab), trace: direction(q), stride: 0, speed: 0,
    bank: 0, curve: 0, split: 0, mama: 0, actor: active(w).id, beforeX: 0, beforeZ: 0 });
  b.parts!.splice(23, 3, ...q.boards.map(s => make("bumper", s.p, "ready", s.h)));
  for (let i = 0; i < PINS.length; i++) {
    const p = b.parts![i];
    if (p.act === "fall" || p.act === "down") continue;
    mark(p, i >= first(b) && i < first(b) + 3 ? "ready" : "wait");
  }
  serve(b);
}

function serve(b: Boss): void {
  const q = lane(b), p = ball(b);
  p.pos = rack(q);
  p.heading = direction(q);
  b.x.grabbed = 0;
  b.x.stride = 0;
  mark(p, "ready");
  go(b, "ready");
  cues(b);
}

function reset(w: World, b: Boss): void {
  const done = first(b);
  Object.assign(b.x, { demo: 0, down: done, shots: 0 });
  b.pos = at(MAMA);
  b.size = 1;
  b.solid = 0;
  b.heading = Math.PI;
  b.parts = [
    ...PINS.map((p, i) => make("pin", i < done ? NESTS[i] : p, i < done ? "down" : "ready",
      i < done ? headingOf(NESTS[i][0] - p[0], NESTS[i][2] - p[2]) : 0)),
    ...NESTS.map(p => make("nest", p)),
    make("ball", rack(lane(b))), make("guide", lane(b).line, "off"),
    ...Array.from({ length: 3 }, () => make("aim", lane(b).line, "off")),
  ];
  setLane(w, b);
}

function moveHero(w: World, b: Boss, u: Body, input: Input): void {
  const [x, z] = input.move, d = hyp(x, z);
  const moving = ready(u) && d > HERO.deadZone;
  const scale = moving ? Math.max(1, d) : Infinity;
  const c = Math.cos(input.camera), s = Math.sin(input.camera);
  const wx = (x * c + z * s) / scale, wz = (x * s - z * c) / scale;
  walk(w, u, wx, wz, b.x.grabbed ? 5.31 : HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!ready(u)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(wx, wz), HERO.turn * STEP);
  const act = moving ? "move" : "idle";
  if (act !== u.act && (u.act === "move" || u.act === "idle" || (u.dur && u.t >= u.dur))) setAct(u, act);
}

const canTake = (b: Boss, u: Body) => b.act === "ready" && flatDist(u.pos, ball(b).pos) <= REACH;
const atLine = (b: Boss, u: Body) => b.x.stride >= STRIDE && flatDist(u.pos, lane(b).line) <= .90;

function take(w: World, b: Boss, u: Body): void {
  b.x.grabbed = 1;
  b.x.stride = 0;
  b.x.trace = direction(lane(b));
  b.x.beforeX = u.pos[0];
  b.x.beforeZ = u.pos[2];
  mark(ball(b), "held");
  go(b, "approach");
  tell(w, "lift", ball(b).pos);
}

function hold(b: Boss, u: Body): void {
  const dx = u.pos[0] - b.x.beforeX, dz = u.pos[2] - b.x.beforeZ, d = hyp(dx, dz);
  b.x.beforeX = u.pos[0];
  b.x.beforeZ = u.pos[2];
  if (d > .004) {
    b.x.stride = Math.min(6, b.x.stride + d);
    b.x.trace = turnTo(b.x.trace, headingOf(dx, dz), 10.9 * STEP);
  }
  const h = b.x.trace, p = ball(b);
  p.pos = [u.pos[0] + dirX(h) * .29, R + .19, u.pos[2] + dirZ(h) * .29];
  p.heading = h;
}

type Roll = { x: number; z: number; h: number; speed: number };
type Contact = { t: number; x: number; z: number };

function boardContact(p: Roll, dx: number, dz: number, b: Board): Contact | undefined {
  const c = Math.cos(b.h), s = Math.sin(b.h), x = p.x - b.p[0], z = p.z - b.p[2];
  const lx = x * c + z * s, lz = -x * s + z * c;
  const vx = dx * c + dz * s, vz = -dx * s + dz * c;
  const width = .23 + R, depth = 2 + R;
  if (Math.abs(vx) < 1e-8 && Math.abs(lx) > width || Math.abs(vz) < 1e-8 && Math.abs(lz) > depth) return;
  const ax = Math.abs(vx) < 1e-8 ? -Infinity : (-Math.sign(vx) * width - lx) / vx;
  const az = Math.abs(vz) < 1e-8 ? -Infinity : (-Math.sign(vz) * depth - lz) / vz;
  const bx = Math.abs(vx) < 1e-8 ? Infinity : (Math.sign(vx) * width - lx) / vx;
  const bz = Math.abs(vz) < 1e-8 ? Infinity : (Math.sign(vz) * depth - lz) / vz;
  const entry = Math.max(ax, az);
  if (entry < 0 || entry > 1 || entry > Math.min(bx, bz)) return;
  const nx = ax >= az ? -Math.sign(vx) : 0, nz = ax < az ? -Math.sign(vz) : 0;
  return { t: entry, x: c * nx - s * nz, z: s * nx + c * nz };
}

function advance(p: Roll, q: Lane, dt: number): V3 | null {
  p.h = wrap(p.h + q.hook * dt);
  const dx = dirX(p.h) * p.speed * dt, dz = dirZ(p.h) * p.speed * dt;
  let found: Contact | undefined;
  for (const board of q.boards) {
    const hit = boardContact(p, dx, dz, board);
    if (hit && (!found || hit.t < found.t)) found = hit;
  }
  p.speed = Math.max(0, p.speed - 1.02 * dt);
  if (!found) {
    p.x += dx;
    p.z += dz;
    return null;
  }
  p.x += dx * found.t + found.x * .009;
  p.z += dz * found.t + found.z * .009;
  const bounced: V3 = [p.x, 0, p.z];
  const dot = dx * found.x + dz * found.z;
  const rx = dx - 2 * dot * found.x, rz = dz - 2 * dot * found.z;
  p.h = headingOf(rx, rz);
  p.speed *= .86;
  p.x += rx * (1 - found.t) * .86;
  p.z += rz * (1 - found.t) * .86;
  return bounced;
}

function releaseHeading(b: Boss, u: Body, h: number): number {
  const q = lane(b), wanted = direction(q, u.pos), error = wrap(wanted - h);
  return flatDist(u.pos, q.line) < 1.33 && Math.abs(error) < .49 ? wrap(h + error * .82) : h;
}

function launch(w: World, b: Boss, u: Body): void {
  const p = ball(b), q = lane(b);
  if (!ready(u) || b.x.stride < STRIDE || u.pos[2] > q.line[2] + 1.65 || u.pos[2] < q.line[2] - 1.83) {
    tell(w, "miss", p.pos);
    serve(b);
    return;
  }
  const h = releaseHeading(b, u, b.x.trace);
  p.pos = [u.pos[0] + dirX(h) * .29, R, u.pos[2] + dirZ(h) * .29];
  p.heading = h;
  Object.assign(b.x, { grabbed: 0, speed: 12.4 + Math.min(.9, b.x.stride * .15), bank: 0, curve: 0, split: 0,
    shots: b.x.shots + Number(!b.x.demo) });
  mark(p, "roll");
  go(b, "roll", 3.55);
  tell(w, "roll", p.pos);
}

function fall(w: World, b: Boss, i: number): void {
  const p = b.parts![i], end = NESTS[i];
  p.heading = headingOf(end[0] - p.pos[0], end[2] - p.pos[2]);
  mark(p, "fall", FALL);
  if (!b.x.demo) b.x.down++;
  tell(w, "pin", p.pos);
}

function settlePins(b: Boss): void {
  for (let i = 0; i < PINS.length; i++) {
    const p = b.parts![i];
    if (p.act !== "fall") continue;
    const f = clamp(p.t / p.dur, 0, 1), [x, , z] = PINS[i], [ex, , ez] = NESTS[i];
    p.pos = [x + (ex - x) * f, 0, z + (ez - z) * f];
    if (f >= 1) mark(p, "down");
  }
}

function roll(w: World, b: Boss): void {
  const p = ball(b), q = lane(b), [x, , z] = p.pos;
  const r = { x, z, h: p.heading, speed: b.x.speed }, bounce = advance(r, q, STEP);
  p.pos = [r.x, R, r.z];
  p.heading = r.h;
  b.x.speed = r.speed;
  if (bounce) {
    b.x.bank++;
    tell(w, "bank", bounce);
  }
  if (b.stage === 2 && !b.x.curve && z > -.82 && r.z <= -.82 && r.x < -.82 && Math.abs(r.h) >= .19) {
    b.x.curve = 1;
    tell(w, "curve", p.pos);
  }
  if (b.stage === 3 && !b.x.split && z > 1.14 && r.z <= 1.14 && Math.abs(r.x) <= 1.14) {
    b.x.split = 1;
    tell(w, "split", p.pos);
  }
  const passed = b.stage === 1 ? b.x.bank > 0 : b.stage === 2 ? b.x.curve > 0 : b.x.split > 0;
  if (passed) for (let i = first(b); i < first(b) + 3; i++) {
    const pin = b.parts![i];
    if (pin.act === "ready" && distToLine(pin.pos[0], pin.pos[2], x, z, r.x, r.z) <= R + PIN_R) fall(w, b, i);
  }
  if (b.stage === 3 && b.x.split && !b.x.mama && flatDist(b.pos, p.pos) <= 1.47) {
    b.x.mama = 1;
    tell(w, "mama", b.pos);
  }
  if (Math.abs(r.x) >= 10.5 || r.z < -13.04 || r.z > 13.94 || b.t >= b.dur || r.speed < 1.4) {
    mark(p, "off");
    go(b, "settle", .67);
  }
}

function settle(w: World, b: Boss): void {
  if (b.t < b.dur || b.x.demo) return;
  const clear = b.x.down >= 3 * b.stage && (b.stage !== 3 || b.x.mama > 0);
  if (!clear) {
    tell(w, "miss", lane(b).line);
    serve(b);
    return;
  }
  tell(w, "clear");
  if (b.stage < 3) {
    b.stage++;
    setLane(w, b);
    return;
  }
  go(b, "dizzy");
  b.solid = 1;
  say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  tell(w, "full");
}

function path(b: Boss, u?: Body): [V3, V3, V3] {
  const q = lane(b);
  if (!u || !atLine(b, u)) return [q.line, q.mid, q.end];
  const h = releaseHeading(b, u, b.x.trace);
  const origin: V3 = [u.pos[0] + .29 * dirX(h), 0, u.pos[2] + .29 * dirZ(h)];
  const trial: Roll = { x: origin[0], z: origin[2], h, speed: 13.05 };
  let bend: V3 | null = null;
  for (let i = 0; i < 42; i++) {
    const bounce = advance(trial, q, .042);
    if (!bend && bounce) bend = bounce;
    if (!bend && trial.z <= q.mid[2] && b.stage !== 1) bend = [trial.x, 0, trial.z];
    if (trial.z <= q.end[2] || Math.abs(trial.x) >= 10.5) break;
  }
  return [origin, bend ?? [(.5 * (origin[0] + trial.x)), 0, .5 * (origin[2] + trial.z)], [trial.x, 0, trial.z]];
}

function cues(b: Boss, u?: Body): void {
  const q = lane(b), p = guide(b);
  const aiming = b.act === "ready" || b.act === "approach" || b.act === "enter";
  mark(p, aiming ? b.act === "approach" && u && atLine(b, u) ? "release" : "ready" : "off");
  if (aiming) p.pos = b.act === "approach" ? at(q.line) : [ball(b).pos[0], 0, ball(b).pos[2]];
  const track = aiming ? path(b, b.act === "approach" ? u : undefined) : null;
  for (let i = 0; i < 3; i++) {
    const point = aim(b, i);
    mark(point, track ? "ready" : "off");
    if (track) point.pos = at(track[i]);
  }
}

function demo(w: World, b: Boss): void {
  const mate = teacherOf(w);
  if (!mate || w.state.brief || b.stage !== 1) return;
  if (b.act === "enter" && b.t >= b.dur) {
    b.x.demo = 1;
    serve(b);
    tell(w, "land");
  }
  if (b.act === "ready" && canTake(b, mate)) take(w, b, mate);
  else if (b.act === "approach") {
    hold(b, mate);
    if (atLine(b, mate)) launch(w, b, mate);
  } else if (b.act === "roll") roll(w, b);
  cues(b, mate);
}

export const tenpin: BossRules = {
  intro: 7.15,
  progress: ["lift", "roll", "bank", "curve", "split", "pin", "mama", "clear"],
  create(w, stage) {
    const b: Boss = { id: "tenpin", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI,
      stage, act: "enter", t: 0, dur: .73, size: 1, solid: 0, x: { ...aidX() } };
    reset(w, b);
    go(b, "enter", .73);
    return b;
  },
  begin(w) { reset(w, boss(w)); },
  controls: {
    active(w) {
      return !!w.state.boss && ["boss", "bossIntro"].includes(w.state.phase) && !DONE.has(boss(w).act);
    },
    input(w, input, _attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = boss(w), down = Number(!!input.grab);
      b.x.pressed = Number(down && !b.x.input);
      b.x.input = down;
      if (!b.x.grabbed && (swap || input.pick != null)) {
        const next = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (next && next.id !== w.state.active && ready(next)) play(w, next);
      }
      moveHero(w, b, active(w), input);
    },
    buttons(w) {
      const b = boss(w), u = active(w);
      if (w.state.phase === "boss" && ready(u) && (b.x.grabbed || canTake(b, u))) w.state.grabs = "grab";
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
    settlePins(b);
    if (w.state.phase === "bossIntro") return demo(w, b);
    const u = active(w);
    if (u.id !== b.x.actor) {
      if (b.x.grabbed) serve(b);
      b.x.actor = u.id;
    }
    if (b.act === "ready" && b.x.pressed && canTake(b, u) && ready(u)) take(w, b, u);
    else if (b.act === "approach") {
      if (b.x.input && ready(u)) hold(b, u);
      else launch(w, b, u);
    } else if (b.act === "roll") roll(w, b);
    else if (b.act === "settle") settle(w, b);
    const focus = b.act === "roll" ? ball(b).pos : u.pos;
    if (!DONE.has(b.act) && flatDist(focus, b.pos) > .25)
      b.heading = turnTo(b.heading, headingOf(focus[0] - b.pos[0], focus[2] - b.pos[2]), STEP * 5.4);
    cues(b, u);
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
    if (w.state.phase !== "bossIntro" || w.state.brief || b.stage !== 1) return null;
    if (b.act === "approach") return lane(b).line;
    return b.act === "enter" || b.act === "ready" ? ball(b).pos : null;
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
    const b = boss(w), p = guide(b);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo || p.act === "off") return null;
    return { hint: b.act === "ready" ? "tenpin-ball" : p.act === "release" ? "tenpin-release" : "tenpin-approach", at: p.pos, first: true };
  },
};
