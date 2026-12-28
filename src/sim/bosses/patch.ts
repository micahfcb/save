/** Match a real swatch, align it with the seam, pin a corner, and walk the wrinkles out. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { dirX, dirZ, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
type Layout = { center: V3; heading: number; shape: number; spots: readonly V3[]; folds: number };
const LAYOUTS: readonly Layout[] = [
  { center: [-.9, 0, -1.05], heading: 0, shape: 0, spots: [[-4.4, 0, 6.8], [4.45, 0, 6.1]], folds: 3 },
  { center: [1.34, 0, -2.85], heading: .72, shape: 1, spots: [[-5.05, 0, 5.9], [4.8, 0, 5.8], [-5.1, 0, .82]], folds: 4 },
  { center: [-1.56, 0, -3.10], heading: -.82, shape: 3, spots: [[-5.08, 0, 6.38], [4.64, 0, 6.6], [-5.58, 0, .17], [4.86, 0, .85]], folds: 5 },
];
const TUFTS = [[-.98, .28], [.82, -.68], [-.72, -1.11], [.98, .61], [-.14, 1.04]] as const;
const TURNED = [-.52, -1.03, 1.52, 1.62];
const REACH = 1.37, LAY = .89, IRON = .61, SMALL = .48, TURN_DISTANCE = 3.10;
const FREE = new Set(["idle", "move", "cheer", "swapIn"]);
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const boss = (w: World) => w.state.boss!;
const layout = (b: Boss) => LAYOUTS[b.stage - 1];
const swatch = (b: Boss, i: number) => b.parts!.find(p => p.id === "swatch" + i)!;
const hole = (b: Boss) => b.parts!.find(p => p.id.startsWith("hole"))!;
const pin = (b: Boss) => b.parts!.find(p => p.id === "pin")!;
const guide = (b: Boss) => b.parts!.find(p => p.id === "guide")!;
const held = (b: Boss) => b.x.held ? swatch(b, b.x.held - 1) : undefined;
const match = (b: Boss) => swatch(b, b.x.shape);
const ready = (u: Body) => isFit(u) && FREE.has(u.act) && u.carries === undefined;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function make(id: string, pos: V3, act = "ready", heading = 0): Part {
  return { id, pos: at(pos), heading, act, t: 0, dur: 0 };
}

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur: 0 });
}

function around(p: V3, h: number, x: number, z: number): V3 {
  const c = Math.cos(h), s = Math.sin(h);
  return [p[0] + x * c - z * s, p[1], p[2] + x * s + z * c];
}

function lane(b: Boss): V3 {
  const { center, heading: h } = layout(b);
  return [center[0] - dirX(h) * TURN_DISTANCE, 0, center[2] - dirZ(h) * TURN_DISTANCE];
}

function reset(w: World, b: Boss): void {
  const a = layout(b), before = b.stage - 1;
  const shape = b.stage === 3 && w.state.setup.seed % 2 === 0 ? 2 : a.shape;
  const candidate = w.state.setup.seed % 3;
  Object.assign(b.x, { held: 0, prepared: 0, pressed: 0, input: Number(w.held.grab), actor: active(w).id, demo: 0,
    pinned: 0, flat: 0, shape, trade: candidate === shape ? 0 : candidate, closed: before,
    total: LAYOUTS.slice(0, before).reduce((count, l) => count + l.folds, 0) });
  b.size = 1;
  b.pos = [a.center[0] * .48, 0, a.center[2] - 3.95];
  b.heading = Math.PI;
  b.parts = [
    ...a.spots.map((p, i) => make("swatch" + i, p, "ready", before ? TURNED[i] : 0)),
    make("hole" + shape, a.center, "ready", a.heading),
    make("pin", around(a.center, a.heading, -1.13, 1.15), "off"),
    make("guide", a.center, "off"),
    ...TUFTS.slice(0, a.folds).map(([x, z], i) => make("fold", around(a.center, a.heading, x, z), "off", a.heading + .65 * i)),
  ];
  go(b, b.stage === 3 ? "swap" : "pick", b.stage === 3 ? 1.08 : 0);
  updateGuide(b, active(w));
}

function moveHero(w: World, b: Boss, u: Body, input: Input): void {
  const [x, z] = input.move, d = hyp(x, z);
  const moves = ready(u) && d > HERO.deadZone;
  const scale = moves ? Math.max(1, d) : Infinity;
  const c = Math.cos(input.camera), s = Math.sin(input.camera);
  const wx = (x * c + z * s) / scale, wz = (x * s - z * c) / scale;
  walk(w, u, wx, wz, b.x.held ? 5.42 : HERO.speed, moves ? HERO.accel : HERO.brake);
  if (!ready(u)) return;
  if (moves) u.heading = turnTo(u.heading, headingOf(wx, wz), HERO.turn * STEP);
  const act = moves ? "move" : "idle";
  if (act !== u.act && (u.act === "move" || u.act === "idle" || (u.dur && u.t >= u.dur))) setAct(u, act);
}

function nearSwatch(b: Boss, u: Body): Part | undefined {
  let nearest: Part | undefined, distance = REACH;
  for (const p of b.parts!) {
    if (!p.id.startsWith("swatch") || p.act !== "ready") continue;
    const d = flatDist(p.pos, u.pos);
    if (d > distance) continue;
    nearest = p;
    distance = d;
  }
  return nearest;
}

function lift(w: World, b: Boss, p: Part): void {
  b.x.held = Number(p.id.slice(-1)) + 1;
  b.x.prepared = Number(b.stage === 1);
  mark(p, "carried");
  go(b, b.x.prepared ? "carry" : "turn");
  tell(w, "lift", p.pos);
}

function drop(w: World, b: Boss): void {
  const p = held(b);
  if (!p) return;
  p.pos[1] = 0;
  mark(p, "ready");
  b.x.held = b.x.prepared = 0;
  if (flatDist(p.pos, hole(b).pos) < 1.65) tell(w, "miss", p.pos);
  go(b, "pick");
}

function carry(w: World, b: Boss, u: Body): void {
  if (!b.x.input || !ready(u)) {
    drop(w, b);
    return;
  }
  const p = held(b)!;
  const a = layout(b);
  const face = hyp(u.mind.vx, u.mind.vz) > .20 ? headingOf(u.mind.vx, u.mind.vz) : u.heading;
  const lift = Math.min(1, p.t / .22);
  p.pos = [u.pos[0] + dirX(face) * .32, .77 * lift, u.pos[2] + dirZ(face) * .32];
  if (b.stage > 1) p.heading = turnTo(p.heading, face, 5.9 * STEP);
  if (p !== match(b)) return;
  if (!b.x.prepared && flatDist(u.pos, lane(b)) < .87) {
    b.x.prepared = 1;
    go(b, "carry");
    tell(w, "turn", p.pos);
  }
  const aligned = b.stage === 1 || Math.abs(wrap(p.heading - a.heading)) <= .52;
  if (!b.x.prepared || flatDist(p.pos, a.center) > LAY) return;
  if (!aligned) {
    b.x.prepared = 0;
    go(b, "turn");
    tell(w, "miss", p.pos);
    return;
  }
  p.pos = at(a.center);
  p.heading = a.heading;
  b.x.held = 0;
  mark(p, "pinned");
  mark(hole(b), "pinned");
  mark(pin(b), "ready");
  go(b, "pin");
  tell(w, "place", p.pos);
}

function swap(w: World, b: Boss): void {
  const a = layout(b), i = b.x.trade, left = swatch(b, i), right = match(b);
  const first = a.spots[i], last = a.spots[b.x.shape];
  const f = Math.min(1, b.t / b.dur), k = f * f * (3 - 2 * f), bow = Math.sin(Math.PI * f);
  const move = (p: Part, from: V3, to: V3, side: number) => {
    p.pos = [from[0] + (to[0] - from[0]) * k, .65 * bow, from[2] + (to[2] - from[2]) * k + .80 * side * bow];
  };
  move(left, first, last, -1);
  move(right, last, first, 1);
  if (b.t <= STEP + 1e-7) tell(w, "swap", a.center);
  if (f >= 1) go(b, "pick");
}

function setPin(w: World, b: Boss): void {
  b.x.pinned = 1;
  mark(pin(b), "set");
  for (const p of b.parts!) if (p.id === "fold") mark(p, "wrinkle");
  go(b, "smooth");
  tell(w, "pin", pin(b).pos);
}

function nextFold(b: Boss, u: Body): Part | undefined {
  let nearest: Part | undefined, distance = Infinity;
  for (const p of b.parts!) {
    if (p.id !== "fold" || p.act !== "wrinkle") continue;
    const d = flatDist(p.pos, u.pos);
    if (d >= distance) continue;
    nearest = p;
    distance = d;
  }
  return nearest;
}

function iron(w: World, b: Boss, u: Body): void {
  const p = nextFold(b, u);
  if (!p || hyp(u.mind.vx, u.mind.vz) < .24 || flatDist(u.pos, p.pos) > IRON) return;
  mark(p, "ironed");
  b.x.flat++;
  if (!b.x.demo) b.x.total++;
  tell(w, "smooth", p.pos);
  if (b.x.demo || b.x.flat < layout(b).folds) return;
  b.x.closed = Math.min(2, b.stage);
  go(b, "button", .78);
  tell(w, "button");
}

function suggestion(b: Boss, u: Body): { hint: string; at: V3 } | null {
  switch (b.act) {
    case "pick": return { hint: "patch-match", at: match(b).pos };
    case "turn": return { hint: "patch-turn", at: held(b) === match(b) ? lane(b) : hole(b).pos };
    case "carry": return { hint: "patch-lay", at: hole(b).pos };
    case "pin": return { hint: "patch-pin", at: pin(b).pos };
    case "smooth": {
      const p = nextFold(b, u);
      return p ? { hint: "patch-smooth", at: p.pos } : null;
    }
    default: return null;
  }
}

function updateGuide(b: Boss, u: Body): void {
  const p = guide(b), next = suggestion(b, u);
  mark(p, next ? "ready" : "off");
  if (next) p.pos = at(next.at);
}

function demo(w: World, b: Boss): void {
  const mate = teacherOf(w);
  if (!mate || w.state.brief || b.stage !== 1) return;
  if (b.act === "enter") {
    if (b.t < b.dur) return;
    b.x.demo = 1;
    go(b, "pick");
    tell(w, "land");
  }
  if (b.act === "pick" && flatDist(mate.pos, match(b).pos) <= REACH) lift(w, b, match(b));
  if (b.act === "carry") {
    b.x.input = 1;
    carry(w, b, mate);
  }
  if (b.act === "pin" && flatDist(mate.pos, pin(b).pos) <= REACH) setPin(w, b);
  if (b.act === "smooth" && b.x.flat < 1) iron(w, b, mate);
  updateGuide(b, mate);
  if (b.x.flat >= 1) mark(guide(b), "off");
}

export const patch: BossRules = {
  intro: 6.8,
  progress: ["lift", "turn", "place", "pin", "smooth", "button"],
  create(w, stage) {
    const b: Boss = { id: "patch", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI,
      stage, act: "enter", t: 0, dur: .72, size: 1, solid: 0, x: { ...aidX() } };
    reset(w, b);
    go(b, "enter", .72);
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
      if (!b.x.held && (swap || input.pick != null)) {
        const next = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (next && next.id !== w.state.active && ready(next)) play(w, next);
      }
      moveHero(w, b, active(w), input);
    },
    buttons(w) {
      const b = boss(w), u = active(w);
      if (w.state.phase !== "boss" || !ready(u)) return;
      if (b.x.held || b.act === "pick" && nearSwatch(b, u) || b.act === "pin" && flatDist(pin(b).pos, u.pos) <= REACH)
        w.state.grabs = "grab";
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
    const u = active(w), a = layout(b);
    if (b.x.actor !== u.id) {
      if (b.x.held) drop(w, b);
      b.x.actor = u.id;
    }
    if (b.act === "swap") swap(w, b);
    else if (b.act === "pick" && b.x.pressed && ready(u)) {
      const p = nearSwatch(b, u);
      if (p) lift(w, b, p);
    } else if (b.act === "turn" || b.act === "carry") carry(w, b, u);
    else if (b.act === "pin" && b.x.pressed && ready(u) && flatDist(pin(b).pos, u.pos) <= REACH) setPin(w, b);
    else if (b.act === "smooth" && ready(u)) iron(w, b, u);
    else if (b.act === "button" && b.t >= b.dur) {
      if (b.stage < 3) {
        b.stage++;
        reset(w, b);
      } else {
        go(b, "sleep", 1.24);
        tell(w, "sleep");
      }
    } else if (b.act === "sleep") {
      b.size = 1 - (1 - SMALL) * Math.min(1, b.t / b.dur);
      if (b.t >= b.dur) {
        go(b, "dizzy");
        b.solid = 1;
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
    }
    const gaze = ["pin", "smooth", "button"].includes(b.act) ? a.center : u.pos;
    if (flatDist(b.pos, gaze) > .3) b.heading = turnTo(b.heading, headingOf(gaze[0] - b.pos[0], gaze[2] - b.pos[2]), 5.8 * STEP);
    updateGuide(b, u);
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
    const b = boss(w), mate = teacherOf(w);
    if (!mate || w.state.phase !== "bossIntro" || w.state.brief || b.stage !== 1 || b.x.flat > 0) return null;
    return suggestion(b, mate)?.at ?? match(b).pos;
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
    if (b.x.demo) return null;
    const v = suggestion(b, active(w));
    return v ? { ...v, first: true } : null;
  },
};
