/** Ride a turning sugar stripe, step over brittle candy, then pull the stick loose. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { clamp, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
type P2 = readonly [number, number];
const CENTER: V3 = [0, 0, -2];
const SEGMENTS = 24, FEET = 12, FORKS = 4, BRANCH = 8;
const OUT = 8.2, INNER = .88, ARC = 7.38;
const TURN = [.275, -.323, .31];
const GAP: readonly (readonly number[])[] = [[], [5, 13], [10, 18]];
const SMALL = .47, REACH = 1.48, TRACK = .94, LAND = .84;
const PULL: V3 = [2.16, 0, -.92];
const SMALL_RIDE = new Set(["walk", "recover"]);
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["idle", "move", "cheer", "swapIn"]);

const boss = (w: World) => w.state.boss!;
const stick = (b: Boss) => b.parts![0];
const guide = (b: Boss) => b.parts![1];
const stripe = (b: Boss, i: number) => b.parts![2 + i];
const foot = (b: Boss, i: number) => b.parts![2 + SEGMENTS + i];
const fork = (b: Boss, i: number) => b.parts![2 + SEGMENTS + FEET + i];
const cracked = (b: Boss, i: number) => GAP[b.stage - 1].includes(i);
const ready = (u: Body) => isFit(u) && FREE.has(u.act) && u.carries === undefined;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

/** Similar lengths make the stripe read like one continuous path, even around the center. */
function points(): P2[] {
  const raw: { p: P2; d: number }[] = [];
  let distance = 0;
  for (let i = 0; i <= 196; i++) {
    const k = i / 196, a = ARC * k, r = OUT + (INNER - OUT) * k;
    const p: P2 = [r * Math.sin(a), r * Math.cos(a)];
    const prev = raw.at(-1)?.p;
    if (prev) distance += hyp(p[0] - prev[0], p[1] - prev[1]);
    raw.push({ p, d: distance });
  }
  let j = 1;
  return Array.from({ length: SEGMENTS + 1 }, (_, i): P2 => {
    const d = distance * i / SEGMENTS;
    while (j < raw.length - 1 && raw[j].d < d) j++;
    const a = raw[j - 1], b = raw[j], k = (d - a.d) / (b.d - a.d);
    return [a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k];
  });
}

const PATH = points();
const SIDE = Array.from({ length: FORKS + 1 }, (_, i): P2 => {
  const a = PATH[BRANCH], b = PATH[BRANCH + 1], k = i / FORKS;
  const outward = Math.sin(k * Math.PI) * 2.02 / hyp(a[0], a[1]);
  return [a[0] + (b[0] - a[0]) * k + a[0] * outward, a[1] + (b[1] - a[1]) * k + a[1] * outward];
});

function part(id: string, pos: V3, act = "ready"): Part {
  return { id, pos: at(pos), heading: 0, act, t: 0, dur: 0 };
}

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0 });
}

function place(b: Boss, p: P2, y = 0): V3 {
  const c = Math.cos(b.x.angle), s = Math.sin(b.x.angle);
  const fly = b.x.skirt, scale = 1 - fly * .51;
  return [CENTER[0] + (c * p[0] + s * p[1]) * scale + fly * 6.4,
    y + Math.sin(fly * Math.PI) * .64, CENTER[2] + (-s * p[0] + c * p[1]) * scale - fly * 2.3];
}

function node(b: Boss, i: number): V3 {
  return place(b, PATH[i]);
}

function segment(b: Boss, part: Part, a: P2, z: P2): void {
  const from = place(b, a), to = place(b, z);
  part.pos = [(from[0] + to[0]) * .5, .04 + from[1], (from[2] + to[2]) * .5];
  part.heading = headingOf(to[0] - from[0], to[2] - from[2]);
  part.dur = flatDist(from, to) + .05;
}

function show(b: Boss): void {
  const visible = b.act !== "dizzy";
  for (let i = 0; i < SEGMENTS; i++) {
    const p = stripe(b, i);
    segment(b, p, PATH[i], PATH[i + 1]);
    mark(p, !visible ? "off" : cracked(b, i) ? "cracked" : i < b.x.step ? "lit" : "fresh");
  }
  for (let i = 0; i < FEET; i++) {
    const p = foot(b, i), n = i * 2 + 2, an = node(b, n - 1), end = node(b, n);
    p.pos = [end[0], .102 + end[1], end[2]];
    p.heading = headingOf(end[0] - an[0], end[2] - an[2]);
    mark(p, visible && b.x.step >= n && !cracked(b, n - 1) ? "lit" : "off");
  }
  for (let i = 0; i < FORKS; i++) {
    const p = fork(b, i);
    if (b.stage === 3) segment(b, p, SIDE[i], SIDE[i + 1]);
    mark(p, visible && b.stage === 3 ? "fork" : "off");
  }
  const p = stick(b);
  p.pos = [CENTER[0], .16 + b.x.pull * .55, CENTER[2]];
  p.heading = headingOf(PULL[0] - CENTER[0], PULL[2] - CENTER[2]);
  mark(p, !visible ? "off" : b.act === "ready" ? "loose" : b.act === "tug" ? "held" : b.act === "unwind" ? "free" : "fixed");
}

function reset(w: World, b: Boss): void {
  Object.assign(b.x, { angle: 0, step: 0, safe: 0, wound: b.stage - 1, ride: 0, fork: 0, cracked: 0, away: 0,
    pull: 0, skirt: 0, input: Number(w.held.grab), pressed: 0, actor: active(w).id, demo: 0, slips: 0, fromX: 0, fromZ: 0 });
  b.pos = at(CENTER);
  b.size = 1;
  b.solid = 0;
  b.heading = Math.PI;
  b.parts = [
    part("stick", CENTER), part("guide", CENTER, "off"),
    ...Array.from({ length: SEGMENTS }, () => part("stripe", CENTER)),
    ...Array.from({ length: FEET }, () => part("foot", CENTER, "off")),
    ...Array.from({ length: FORKS }, () => part("fork", CENTER, "off")),
  ];
  go(b, "find");
  show(b);
  cues(b);
}

function moveHero(w: World, b: Boss, u: Body, input: Input): void {
  const [x, z] = input.move, d = hyp(x, z), moving = ready(u) && d > HERO.deadZone;
  const size = moving ? Math.max(1, d) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const wx = (x * c + z * s) / size, wz = (x * s - z * c) / size;
  walk(w, u, wx, wz, b.act === "tug" ? 4.86 : b.x.ride ? 5.75 : HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!ready(u)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(wx, wz), HERO.turn * STEP);
  const act = moving ? "move" : "idle";
  if (act !== u.act && (u.act === "move" || u.act === "idle" || (u.dur && u.t >= u.dur))) setAct(u, act);
}

function rotate(b: Boss, u: Body): void {
  const rate = b.act === "unwind" ? TURN[b.stage - 1] * (1 + 9 * Math.min(1, b.t / .53)) : TURN[b.stage - 1];
  if (b.act === "unwind" && b.stage === 3) b.x.skirt = clamp((b.t - .17) / (b.dur - .17), 0, 1);
  const turn = rate * STEP;
  b.x.angle = wrap(b.x.angle + turn);
  b.heading = wrap(Math.PI - b.x.angle);
  if (b.x.ride && b.act === "walk" && ready(u)) {
    const x = u.pos[0] - CENTER[0], z = u.pos[2] - CENTER[2], s = Math.sin(turn), c = Math.cos(turn);
    u.pos[0] = CENTER[0] + c * x + s * z;
    u.pos[2] = CENTER[2] - s * x + c * z;
  }
}

function distanceTo(u: Body, a: V3, z: V3): number {
  return distToLine(u.pos[0], u.pos[2], a[0], a[2], z[0], z[2]);
}

function support(b: Boss, u: Body): { main: number; fork: number; tile: number } {
  const n = b.x.step;
  let main = Infinity, fork = Infinity, tile = n;
  for (let i = Math.max(0, n - 2); i <= Math.min(SEGMENTS - 1, n + 1); i++) {
    const d = distanceTo(u, node(b, i), node(b, i + 1));
    if (d < main) {
      main = d;
      tile = i;
    }
  }
  if (b.stage === 3 && Math.abs(n - BRANCH) < 3) for (let i = 0; i < FORKS; i++)
    fork = Math.min(fork, distanceTo(u, place(b, SIDE[i]), place(b, SIDE[i + 1])));
  return { main, fork, tile };
}

function recover(w: World, b: Boss, u: Body): void {
  Object.assign(b.x, { ride: 0, fork: 0, cracked: 0, away: 0, slips: b.x.slips + 1 });
  go(b, "recover");
  tell(w, "slip", u.pos);
}

function ride(w: World, b: Boss, u: Body): void {
  const { main, fork, tile } = support(b, u);
  b.x.fork = Number(fork <= TRACK && main > .76);
  b.x.ride = Number(Math.min(main, fork) <= TRACK + .15);
  b.x.away = b.x.ride ? 0 : b.x.away + STEP;
  const speed = hyp(u.mind.vx, u.mind.vz);
  if (!b.x.fork && cracked(b, tile) && main < TRACK && speed < 1.82)
    b.x.cracked += STEP;
  else b.x.cracked = Math.max(0, b.x.cracked - 3.72 * STEP);
  if (b.x.away > .51 || b.x.cracked > .27) return recover(w, b, u);

  const i = b.x.step + 1;
  if (b.x.fork || speed < .24 || flatDist(u.pos, node(b, i)) > LAND) return;
  b.x.step = i;
  if (cracked(b, i - 1)) tell(w, "gap", node(b, i));
  else {
    b.x.safe = i;
    tell(w, "foot", node(b, i));
  }
  if (i >= SEGMENTS) {
    b.x.ride = 0;
    go(b, "ready");
    tell(w, "center", stick(b).pos);
  }
}

const canTake = (b: Boss, u: Body) => b.act === "ready" && flatDist(u.pos, stick(b).pos) <= REACH;
const CAN_X = PULL[0] - CENTER[0], CAN_Z = PULL[2] - CENTER[2], CAN_LENGTH = hyp(CAN_X, CAN_Z);

function grip(w: World, b: Boss, u: Body): void {
  b.x.fromX = u.pos[0];
  b.x.fromZ = u.pos[2];
  b.x.pull = 0;
  go(b, "tug");
  tell(w, "grip", stick(b).pos);
}

function tug(w: World, b: Boss, u: Body): void {
  if (!b.x.input || !ready(u) || flatDist(u.pos, CENTER) > 4.12) {
    b.x.pull = 0;
    go(b, "ready");
    tell(w, "miss", stick(b).pos);
    return;
  }
  const dx = u.pos[0] - b.x.fromX, dz = u.pos[2] - b.x.fromZ;
  const k = clamp((dx * CAN_X + dz * CAN_Z) / CAN_LENGTH / 1.36, 0, 1);
  b.x.pull += clamp(k - b.x.pull, -3.2 * STEP, 5.09 * STEP);
  if (b.x.pull < .93) return;
  b.x.pull = 1;
  b.x.wound = b.stage;
  go(b, "unwind", b.stage === 3 ? 1.66 : .98);
  tell(w, "unwind", stick(b).pos);
}

function cues(b: Boss): void {
  const p = guide(b);
  let at: V3 | undefined;
  if (b.act === "find") at = node(b, 0);
  if (b.act === "recover") at = node(b, b.x.safe);
  if (b.act === "walk") at = node(b, b.x.step + 1);
  if (b.act === "ready") at = CENTER;
  if (b.act === "tug") at = PULL;
  mark(p, at ? b.act === "walk" && cracked(b, b.x.step) ? "gap" : "ready" : "off");
  if (at) p.pos = [at[0], .04, at[2]];
}

function demo(w: World, b: Boss): void {
  const mate = teacherOf(w);
  if (!mate || w.state.brief || b.stage !== 1) return;
  if (b.act === "enter" && b.t >= b.dur) {
    b.x.demo = 1;
    go(b, "find");
    tell(w, "land");
  }
  if (b.x.step < 6) {
    rotate(b, mate);
    if (b.act === "find" && flatDist(mate.pos, node(b, 0)) <= LAND + .16) {
      b.x.ride = 1;
      go(b, "walk");
      tell(w, "ride", mate.pos);
    } else if (b.act === "walk") ride(w, b, mate);
    else if (b.act === "recover" && flatDist(mate.pos, node(b, b.x.safe)) < LAND) go(b, "walk");
  }
  show(b);
  cues(b);
  if (b.x.step >= 6) mark(guide(b), "off");
}

export const lolly: BossRules = {
  intro: 7.20,
  progress: ["ride", "foot", "gap", "center", "grip", "unwind"],
  create(w, stage) {
    const b: Boss = { id: "lolly", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI,
      stage, act: "enter", t: 0, dur: .71, size: 1, solid: 0, x: { ...aidX() } };
    reset(w, b);
    go(b, "enter", .71);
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
      if (b.act !== "tug" && (swap || input.pick != null)) {
        const next = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (next && next.id !== w.state.active && ready(next)) play(w, next);
      }
      moveHero(w, b, active(w), input);
    },
    buttons(w) {
      const b = boss(w), u = active(w);
      if (w.state.phase === "boss" && ready(u) && (b.act === "tug" || canTake(b, u))) w.state.grabs = "grab";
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
    if (w.state.phase === "bossIntro") return demo(w, b);
    const u = active(w);
    if (b.x.actor !== u.id) {
      if (SMALL_RIDE.has(b.act)) recover(w, b, u);
      b.x.actor = u.id;
    }
    rotate(b, u);
    if (b.act === "find" && flatDist(u.pos, node(b, 0)) <= LAND) {
      b.x.ride = 1;
      go(b, "walk");
      tell(w, "ride", u.pos);
    } else if (b.act === "walk") ride(w, b, u);
    else if (b.act === "recover" && flatDist(u.pos, node(b, b.x.safe)) <= LAND) {
      b.x.ride = 1;
      go(b, "walk");
      tell(w, "ride", u.pos);
    } else if (b.act === "ready" && b.x.pressed && canTake(b, u) && ready(u)) grip(w, b, u);
    else if (b.act === "tug") tug(w, b, u);
    else if (b.act === "unwind" && b.t >= b.dur) {
      if (b.stage < 3) {
        b.stage++;
        reset(w, b);
      } else {
        go(b, "dizzy");
        b.solid = 1;
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
    }
    show(b);
    cues(b);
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
    if (w.state.phase !== "bossIntro" || w.state.brief || b.stage !== 1 || b.x.step >= 6) return null;
    const p = guide(b);
    return p.act === "off" ? node(b, 0) : p.pos;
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
    const hint = b.act === "find" ? "lolly-step" : b.act === "recover" ? "lolly-return" : b.act === "ready" ? "lolly-stick"
      : b.act === "tug" ? "lolly-pull" : p.act === "gap" ? "lolly-gap" : "lolly-follow";
    return { hint, at: p.pos, first: true };
  },
};
