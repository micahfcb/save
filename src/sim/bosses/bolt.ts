/** The spanner follows the player's real turn. Oil and a washer free the other thread. */
import { STEP, type Boss, type Input, type TrailDot as Part, type V3 } from "../../contract.ts";
import { clamp, dirX, dirZ, headingOf, hyp, mix, TAU, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

export const BOLT_CENTER: V3 = [0, 0, -3.2];
const C = BOLT_CENTER;
const OIL: V3 = [5.9, .42, 2.6], PORT: V3 = [0, .1, -1.45], WASHER: V3 = [-5.75, .18, 1.9];
const SEAT: V3 = [C[0], .13, C[2]];
const REACH = 4.55, SMALL = .51, LIFT = .35;
const PLAIN = 3.08, RUSTY = 3.88, TOP = 2.68, LOWER = 3.15;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const part = (id: string, pos: V3, act: string, dur = 0, heading = Math.PI): Part => ({ id, pos: at(pos), act, t: 0, dur, heading });
const boss = (w: World) => w.state.boss!;
const get = (b: Boss, id: string) => b.parts!.find((p) => p.id === id)!;
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const set = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, stage: boss(w).stage, pos: at(pos) });
const ident = (b: Boss, id: string) => -2 - b.parts!.indexOf(get(b, id));
const total = (b: Boss) => b.stage === 1 ? PLAIN : b.stage === 2 ? RUSTY : b.x.washer ? LOWER : TOP;
const theta = (pos: V3) => Math.atan2(pos[0] - C[0], pos[2] - C[2]);
const nose = (b: Boss) => b.x.turn + b.x.zero;

export function spannerPoint(a: number, radius: number, y: number): V3 {
  return [C[0] + Math.sin(a) * radius, y, C[2] + Math.cos(a) * radius];
}
function target(b: Boss): V3 {
  return spannerPoint(b.x.last + b.x.dir * .31, REACH, .06);
}
function cue(b: Boss, act: string, pos: V3): void {
  const p = get(b, "guide");
  p.pos[0] = pos[0];
  p.pos[2] = pos[2];
  set(p, act);
}
function displayTool(b: Boss): void {
  const a = nose(b), spanner = get(b, "spanner"), grip = get(b, "grip");
  spanner.pos[1] = .86 + b.x.lift;
  spanner.heading = Math.PI - a;
  grip.pos = spannerPoint(a, REACH, .64 + b.x.lift);
  const active = b.act === "align" || b.act === "turn" || (b.act === "enter" && b.x.demo);
  set(spanner, LIMP.has(b.act) || b.act === "pop" ? "off" : active ? (b.act === "turn" || b.x.demo ? "turn" : "ready") : "wait");
  set(grip, active ? (b.act === "turn" || b.x.demo ? "held" : "ready") : "off");
  const arrows = b.parts!.filter((p) => p.id === "arrow");
  for (const [i, p] of arrows.entries()) {
    const h = i * TAU / arrows.length;
    const t = b.x.dir > 0 ? h + Math.PI / 2 : h - Math.PI / 2;
    p.heading = Math.PI - t;
    set(p, active ? b.x.dir > 0 ? "cw" : "ccw" : "off");
  }
}
function arrange(b: Boss): void {
  b.parts = [
    part("thread", [C[0], .12, C[2]], "fixed", .98),
    part("spanner", [C[0], .86, C[2]], "ready", REACH),
    part("grip", spannerPoint(0, REACH, .64), "ready", .65),
    ...Array.from({ length: 6 }, (_, i) => part("arrow", spannerPoint(i * TAU / 6, REACH, .06), "off", 1.05)),
    part("oil", OIL, "off", .36),
    part("port", PORT, "off", .65),
    part("washer", WASHER, "off", 1.26),
    part("washer-seat", SEAT, "off", 1.34),
    part("guide", [C[0], .06, C[2]], "off"),
  ];
}
function resetStage(b: Boss): void {
  b.x.zero = [0, .36, -.27][b.stage - 1];
  b.x.startLift = b.x.lift = LIFT * (b.stage - 1);
  b.x.dir = b.stage === 2 ? -1 : 1;
  b.x.step = b.x.click = b.x.grip = 0;
  b.pos = [C[0], b.x.lift, C[2]];
  b.heading = Math.PI;
  if (b.stage === 2 && !b.x.oiled) {
    get(b, "oil").pos = at(OIL);
    set(get(b, "oil"), "loose");
    set(get(b, "port"), "ready");
    go(b, "oil");
  } else go(b, "align");
}
function updateGuide(b: Boss): void {
  if (b.act === "align") cue(b, "grip", get(b, "grip").pos);
  else if (b.act === "turn") cue(b, "turn", target(b));
  else if (b.act === "oil") cue(b, "oil", get(b, "oil").act === "held" ? PORT : get(b, "oil").pos);
  else if (b.act === "washer") cue(b, "washer", get(b, "washer").act === "held" ? SEAT : get(b, "washer").pos);
  else set(get(b, "guide"), "off");
}
function movement(w: World, input: Input): void {
  const u = active(w), len = hyp(input.move[0], input.move[1]);
  if (u.act === "turned" || u.act === "squashed" || u.act === "catchAndSlam") return;
  const moving = len >= HERO.deadZone;
  const x = moving ? input.move[0] / Math.max(1, len) : 0, y = moving ? input.move[1] / Math.max(1, len) : 0;
  const sin = Math.sin(input.camera), cos = Math.cos(input.camera);
  const wx = x * cos + y * sin, wz = x * sin - y * cos;
  walk(w, u, wx, wz, HERO.speed * .91, moving ? HERO.accel : HERO.brake);
  if (moving) {
    u.heading = turnTo(u.heading, headingOf(wx, wz), STEP * HERO.turn);
    if (u.act !== "move") setAct(u, "move");
  } else if (u.act === "move" || u.act === "grab") setAct(u, "idle");
}
function release(w: World, b: Boss, slipped: boolean): void {
  b.x.grip = 0;
  go(b, "align");
  if (slipped) tell(w, "slip", get(b, "grip").pos);
}
function torque(w: World, b: Boss, u: Body, demo = false): void {
  const radius = flatDist(u.pos, C), t = theta(u.pos);
  const delta = clamp(wrap(t - b.x.last), -.065, .065) * b.x.dir;
  b.x.last = t;
  if (demo && b.x.step >= .74) return;
  if (!demo && (!w.held.grab || b.x.who !== u.id)) {
    release(w, b, false);
    return;
  }
  if (radius < REACH - 1.19 || radius > REACH + 1.18 || flatDist(u.pos, get(b, "grip").pos) > 1.74) {
    if (!demo) release(w, b, true);
    return;
  }
  if (delta < .0007 || hyp(u.mind.vx, u.mind.vz) < .30) return;
  const move = Math.min(delta, total(b) - b.x.step);
  b.x.step += move;
  b.x.turn += move * b.x.dir;
  b.x.lift = b.x.startLift + LIFT * b.x.step / total(b);
  if (b.x.step >= b.x.click) {
    b.x.click = b.x.step + .53;
    tell(w, "turn", get(b, "grip").pos);
  }
  if (demo || b.x.step < total(b) - 1e-6) return;
  b.x.grip = 0;
  go(b, "rise", .57);
  tell(w, "rise");
}

function toolContact(b: Boss, id: string): V3 {
  const p = get(b, id);
  if (p.act === "held") return id === "oil" ? PORT : SEAT;
  return p.pos;
}
function carryTools(w: World, b: Boss): void {
  const u = active(w);
  for (const id of ["oil", "washer"]) {
    const p = get(b, id);
    if (p.act !== "held") continue;
    p.pos[0] = u.pos[0] + dirX(u.heading) * .67;
    p.pos[1] = u.pos[1] + (id === "oil" ? .35 : .18);
    p.pos[2] = u.pos[2] + dirZ(u.heading) * .67;
    p.heading = u.heading;
  }
}
function rise(w: World, b: Boss): void {
  if (b.t < b.dur) return;
  if (b.stage < 3) {
    b.x.rounds = b.stage;
    b.stage++;
    resetStage(b);
  } else if (!b.x.washer) {
    const p = get(b, "washer");
    p.pos = at(WASHER);
    set(p, "loose");
    set(get(b, "washer-seat"), "ready");
    go(b, "washer");
  } else {
    b.x.rounds = 3;
    go(b, "pop", 1.16);
    tell(w, "pop");
  }
}
const body = makeBulk(0, 1.04);
const bulks = [body];

export const bolt: BossRules = {
  intro: 5.65,
  progress: ["grip", "turn", "oil", "lube", "washer", "seat", "rise", "reverse", "full"],
  create(_w, stage) {
    const b: Boss = {
      id: "bolt", pos: at(C), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 1.12, size: 1, solid: 0,
      x: { turn: stage === 1 ? 0 : stage === 2 ? PLAIN : PLAIN - RUSTY, zero: 0, dir: 1, lift: 0, startLift: 0,
        rounds: stage - 1, oiled: stage === 3 ? 1 : 0, washer: 0, step: 0, click: 0, last: 0, grip: 0, demo: 0 },
    };
    arrange(b);
    displayTool(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    b.x.turn = b.stage === 1 ? 0 : b.stage === 2 ? PLAIN : PLAIN - RUSTY;
    resetStage(b);
    displayTool(b);
    updateGuide(b);
  },
  across(w) {
    const b = boss(w);
    if (w.state.phase !== "bossIntro" || w.state.brief || b.stage !== 1) return null;
    if (!b.x.demo) return get(b, "grip").pos;
    return b.x.step < .74 ? target(b) : get(b, "grip").pos;
  },
  controls: {
    active: (w) => w.state.phase === "boss" && boss(w).act === "turn" && !!boss(w).x.grip,
    input: movement,
    buttons(w) { w.state.grabs = "grab"; },
  },
  action: { active: (w) => w.state.phase === "boss" && !LIMP.has(boss(w).act), marked: () => null, press() {}, button: "none" },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (w.state.phase === "bossIntro") {
      const mate = partnerOf(w), handle = get(b, "grip");
      if (!w.state.brief && mate && b.stage === 1) {
        if (!b.x.demo && flatDist(mate.pos, handle.pos) < 1.35) {
          b.x.demo = 1;
          b.x.last = theta(mate.pos);
          tell(w, "grip", handle.pos);
        }
        if (b.x.demo) torque(w, b, mate, true);
      }
      b.pos[1] = b.x.lift;
      displayTool(b);
      return;
    }
    if (w.state.phase !== "boss") return;
    if (b.act === "turn") torque(w, b, active(w));
    else if (b.act === "oil" || b.act === "washer") carryTools(w, b);
    else if (b.act === "pour") {
      const oil = get(b, "oil"), f = clamp(b.t / b.dur, 0, 1);
      oil.pos[1] = 1.58 + Math.sin(f * Math.PI) * .30;
      if (f >= 1) {
        b.x.oiled = 1;
        set(oil, "spent");
        set(get(b, "port"), "off");
        go(b, "align");
        tell(w, "lube", PORT);
      }
    } else if (b.act === "seat") {
      const p = get(b, "washer"), f = clamp(b.t / b.dur, 0, 1);
      p.pos = [mix(b.x.seatX, SEAT[0], f), mix(b.x.seatY, SEAT[1], f), mix(b.x.seatZ, SEAT[2], f)];
      if (f >= 1) {
        b.x.washer = 1;
        b.x.startLift = b.x.lift;
        b.x.step = b.x.click = 0;
        b.x.dir = -1;
        set(p, "seated");
        set(get(b, "washer-seat"), "off");
        go(b, "align");
        tell(w, "reverse", SEAT);
      }
    } else if (b.act === "rise") rise(w, b);
    else if (b.act === "pop") {
      const f = clamp(b.t / b.dur, 0, 1);
      b.pos[1] = b.x.lift * (1 - f) + Math.sin(f * Math.PI) * .70;
      b.pos[2] = C[2] + 1.57 * f;
      if (f >= 1) {
        go(b, "dizzy", 18 + w.tune.dizzyMore);
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
    } else if (b.act === "carried") b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
    else if (b.act === "jailed" && b.t >= b.dur) win(w);
    if (b.act !== "pop" && !LIMP.has(b.act)) b.pos[1] = b.x.lift;
    displayTool(b);
    updateGuide(b);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (b.act === "carried" || b.act === "flying" || b.act === "jailed") return [];
    body.x = b.pos[0];
    body.z = b.pos[2];
    return bulks;
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) <= reach) return BOSS;
    const id = b.act === "align" ? "grip" : b.act === "oil" || b.act === "washer" ? b.act : null;
    if (!id) return null;
    const p = toolContact(b, id);
    return hyp(x - p[0], z - p[2]) <= Math.min(1.68, reach) ? ident(b, id) : null;
  },
  posOf(w, id) {
    const b = boss(w);
    if (id === BOSS) return b.pos;
    const p = b.parts![-2 - id];
    return p ? toolContact(b, p.id) : b.pos;
  },
  pull(w, id) {
    const b = boss(w), u = active(w);
    if (b.act === "align" && id === ident(b, "grip")) {
      b.x.who = u.id;
      b.x.last = theta(u.pos);
      b.x.grip = 1;
      go(b, "turn");
      tell(w, "grip", get(b, "grip").pos);
      return true;
    }
    if ((b.act !== "oil" && b.act !== "washer") || id !== ident(b, b.act)) return false;
    const isOil = b.act === "oil", p = get(b, b.act);
    if (p.act === "loose") {
      set(p, "held");
      tell(w, isOil ? "oil" : "washer", p.pos);
    } else if (isOil) {
      p.pos = [.48, 1.58, C[2] + 1.25];
      p.heading = 0;
      set(p, "pour");
      go(b, "pour", .76);
    } else {
      b.x.seatX = p.pos[0];
      b.x.seatY = p.pos[1];
      b.x.seatZ = p.pos[2];
      set(p, "seat");
      go(b, "seat", .64);
      tell(w, "seat", SEAT);
    }
    return true;
  },
  turn(w, _id, heading) { boss(w).heading = heading; },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    go(boss(w), "dizzy", 18 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), p = get(b, "guide");
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    return p.act === "off" ? null : { hint: "bolt-" + p.act, at: p.pos, first: true };
  },
};
