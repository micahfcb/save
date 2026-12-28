/** Line up a pass through the gate to send the goalkeeper the wrong way. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { CUP_GATES, CUP_GOAL_HALF, CUP_GOAL_Z, CUP_HOME, CUP_KEEPER_Z, CUP_LANES } from "../../worlds/cupnight.ts";
import { aidX, beginLesson, gotOn, stepAid, wantsLesson } from "../aid.ts";
import { drop } from "../carry.ts";
import { play, rescue } from "../caught.ts";
import { cupLine, throughGate } from "../cup-pass.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, isFit, partnerOf, say, setAct, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const TIME = { rise: 0.82, gather: 0.45, fake: 0.58, dive: 0.42, recover: 0.72, save: 0.55, goal: 1.25, punt: 0.52 };
const FOOT = 0, PASS = 1, SHOT = 2, REBOUND = 3;
const BALL_Y = 0.43, NET_Y = 0.65;
const DIVE_X = [3.3, 3.2, 2.9], OPEN = [7.5, 6.5, 5.8];
const COVER = 1.78, SET_FEET = 0.24;
const SMALL = 0.46;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts!;
const stages = (b: Boss) => CUP_GATES[b.stage - 1];
const gateZ = (b: Boss) => stages(b)[Math.min(b.x.gates, stages(b).length - 1)];
const finalGate = (b: Boss) => b.stage === 3 && b.x.gates >= 1 && !b.x.demo;
const goalieSide = (b: Boss, id: number) => id === b.x.left ? -1 : 1;
const onPitch = (w: World) => w.state.boss?.id === "keeper" && !LIMP.has(w.state.boss.act);
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const home = (side: number): V3 => [side * CUP_HOME.x, 0, CUP_HOME.z];
const foot = (u: Body): V3 => [u.pos[0], BALL_Y, u.pos[2] - 0.72];
const net = (b: Boss, side: number): V3 => [side * (CUP_GOAL_HALF[b.stage - 1] - 0.56), NET_Y, CUP_GOAL_Z];

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function part(p: Part, act: string, pos: V3): void {
  p.pos = at(pos);
  if (p.act === act) return;
  p.act = act;
  p.t = 0;
}
function feet(u: Body, pos: V3): void {
  u.pos = [pos[0], u.pos[1], pos[2]];
  u.heading = 0;
  u.mind.vx = u.mind.vz = u.mind.wx = u.mind.wz = 0;
}
/** Fans watch from two sidelines. Keep the real ball and both passing lanes visible. */
function sidelines(w: World, b: Boss): void {
  let i = 0;
  for (const u of units(w)) {
    if (u.side !== "hero" || u.id === b.x.left || u.id === b.x.right || u.id === w.state.active || u.act === "turned" || u.carries !== undefined) continue;
    const seat = Math.floor(i / 2), side = i++ % 2 ? 1 : -1;
    const x = side * (11.7 + 1.8 * Math.floor(seat / 7)), z = -2.2 + (seat % 7) * 1.08;
    u.pos[0] = x;
    u.pos[2] = z;
    u.mind.vx = u.mind.vz = u.mind.wx = u.mind.wz = 0;
    u.heading = headingOf(w.state.ball.pos[0] - x, w.state.ball.pos[2] - z);
    if (u.act === "move") setAct(u, "idle");
  }
}
function lineup(w: World, b: Boss): void {
  const a = active(w);
  let p = partnerOf(w);
  if (!p || !isFit(p) || p.id === a.id) {
    p = units(w).find((u) => u.id !== a.id && u.mind.team && isFit(u))
      ?? units(w).find((u) => u.id !== a.id && u.mind.team)
      ?? units(w).find((u) => u.id !== a.id && u.side === "hero")!;
    if (!isFit(p)) rescue(w, p);
  }
  for (const u of [a, p]) {
    drop(w, u);
    setAct(u, "idle");
  }
  w.state.partner = p.id;
  b.x.left = a.id;
  b.x.right = p.id;
  b.x.owner = a.id;
  feet(a, [-CUP_HOME.x, 0, b.stage === 1 ? 1.2 : CUP_HOME.z]);
  feet(p, home(1));
}
function receiver(w: World, b: Boss, from = active(w)): Body {
  const u = w.byId.get(from.id === b.x.left ? b.x.right : b.x.left)!;
  if (!isFit(u)) rescue(w, u);
  return u;
}
function clearWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function reset(w: World, b: Boss): void {
  b.x.ball = FOOT;
  b.x.gates = b.x.armed = b.x.faked = b.x.passOK = b.x.flightT = b.x.elapsed = 0;
  b.x.goals = b.stage - 1;
  b.x.settle = b.x.lined = b.x.queued = b.x.walk = 0;
  b.x.side = -1;
  b.x.lean = 0;
  b.x.nextPunt = 10.2;
  b.heading = Math.PI;
  b.pos = [0, 0, CUP_KEEPER_Z];
  for (const p of parts(b)) p.act = "off";
  const ball = w.state.ball;
  ball.state = "ready";
  ball.back = 1;
  ball.vel = [0, 0, 0];
  w.juggle = 0;
  w.state.warnings.length = 0;
  w.press.left = w.take.left = w.dart.left = 0;
}
function ballAt(w: World, p: V3): void {
  const ball = w.state.ball;
  ball.vel = [(p[0] - ball.pos[0]) / STEP, (p[1] - ball.pos[1]) / STEP, (p[2] - ball.pos[2]) / STEP];
  ball.pos = at(p);
}
function launch(w: World, b: Boss, kind: number, from: V3, to: V3, dur: number): void {
  b.x.ball = kind;
  b.x.flightT = 0;
  b.x.flightDur = dur;
  [b.x.fx, b.x.fy, b.x.fz] = from;
  [b.x.tx, b.x.ty, b.x.tz] = to;
  const ball = w.state.ball;
  ball.state = kind === REBOUND ? "returning" : "flying";
  ball.back = 0;
  ballAt(w, from);
}
function pass(w: World, b: Boss, from: Body, to: Body): void {
  const start = foot(from), end = foot(to);
  from.heading = headingOf(end[0] - start[0], end[2] - start[2]);
  setAct(from, "kick", 0.28);
  b.x.sender = from.id;
  b.x.receive = to.id;
  b.x.checked = 0;
  b.x.planted = Number(!finalGate(b) || b.x.settle >= 1);
  b.x.passOK = b.x.queued = 0;
  launch(w, b, PASS, start, end, Math.max(0.32, hyp(end[0] - start[0], end[2] - start[2]) / 23));
  tell(w, "pass", start);
}
function shoot(w: World, b: Boss, u: Body): void {
  const start = foot(u), end = net(b, goalieSide(b, u.id));
  b.x.shooter = u.id;
  launch(w, b, SHOT, start, end, Math.max(0.25, hyp(end[0] - start[0], end[2] - start[2]) / 25));
  b.x.checked = 0;
  u.heading = headingOf(end[0] - start[0], end[2] - start[2]);
  setAct(u, "kick", 0.25);
  say(w, { type: "kick", unit: u.id });
  tell(w, "kick", start);
}
function rebound(w: World, b: Boss): void {
  const p = w.state.ball.pos;
  launch(w, b, REBOUND, p, foot(active(w)), 0.81);
  tell(w, "rebound", p);
}
function kickOff(w: World, b: Boss): void {
  const u = active(w);
  b.x.owner = u.id;
  b.x.ball = FOOT;
  w.state.ball.state = "ready";
  w.state.ball.back = 1;
  if (u.act === "idle" || u.act === "move") u.heading = 0;
  ballAt(w, foot(u));
}
function checkGate(w: World, b: Boss): void {
  b.x.checked = 1;
  const z = gateZ(b), start: V3 = [b.x.fx, b.x.fy, b.x.fz], end: V3 = [b.x.tx, b.x.ty, b.x.tz];
  if (!b.x.planted || !throughGate(start, end, z)) {
    tell(w, "miss", [0, 0.4, z]);
    return;
  }
  if (b.x.gates < stages(b).length) b.x.gates++;
  tell(w, "gate", [0, 0.4, z]);
  if (b.x.gates < stages(b).length) return;
  clearWarning(w, b);
  b.x.armed = 1;
  b.x.side = goalieSide(b, b.x.sender);
  b.x.diveFrom = b.pos[0];
  go(b, "gather", TIME.gather);
  tell(w, "gather");
}
function save(w: World, b: Boss): void {
  clearWarning(w, b);
  go(b, "save", TIME.save);
  tell(w, "save", w.state.ball.pos);
  rebound(w, b);
}
function goal(w: World, b: Boss): void {
  clearWarning(w, b);
  b.x.goals++;
  b.x.ball = FOOT;
  go(b, "goal", TIME.goal);
  tell(w, "goal", w.state.ball.pos);
}
function moveBall(w: World, b: Boss): void {
  if (b.x.ball === FOOT) {
    if (b.act !== "goal") kickOff(w, b);
    return;
  }
  const p = w.state.ball.pos, mode = b.x.ball;
  b.x.flightT += STEP;
  const k = Math.min(1, b.x.flightT / b.x.flightDur), target = mode === REBOUND ? foot(active(w)) : [b.x.tx, b.x.ty, b.x.tz];
  const to: V3 = k === 1 ? [target[0], target[1], target[2]] : [b.x.fx + (target[0] - b.x.fx) * k, b.x.fy + (target[1] - b.x.fy) * k, b.x.fz + (target[2] - b.x.fz) * k];
  if (mode === REBOUND) to[1] += 0.52 * Math.sin(Math.PI * k);
  ballAt(w, to);
  if (mode === PASS && !b.x.checked && b.x.fx * to[0] <= 0) checkGate(w, b);
  if (mode === SHOT && !b.x.checked && to[2] <= CUP_KEEPER_Z) {
    b.x.checked = 1;
    const a = clamp((CUP_KEEPER_Z - p[2]) / (to[2] - p[2] || 1), 0, 1), x = p[0] + (to[0] - p[0]) * a;
    if (Math.abs(x - b.pos[0]) <= COVER) {
      ballAt(w, [x, to[1], CUP_KEEPER_Z]);
      save(w, b);
      return;
    }
  }
  if (k < 1) {
    if (mode === REBOUND) w.state.ball.back = k;
    return;
  }
  if (mode === SHOT) {
    if (Math.abs(to[0]) < CUP_GOAL_HALF[b.stage - 1]) goal(w, b);
    else rebound(w, b);
    return;
  }
  if (mode === PASS) {
    const u = w.byId.get(b.x.receive)!;
    if (!isFit(u)) rescue(w, u);
    if (u.id !== w.state.active) play(w, u);
    w.state.partner = receiver(w, b, u).id;
    u.heading = 0;
    b.x.teach = 0;
    tell(w, "receive", to);
  } else say(w, { type: "ballBack" });
  kickOff(w, b);
}
function preview(w: World, b: Boss): void {
  const [gate, start, end, open] = parts(b);
  const from = active(w), a = foot(from), p = receiver(w, b, from), z = gateZ(b);
  const next = foot(p), ready = b.x.ball === FOOT && (b.act !== "goal");
  const guide = ready && !b.x.armed;
  const lined = guide && throughGate(a, next, z);
  const needsSet = finalGate(b);
  b.x.lined = Number(lined);
  b.x.settle = lined && needsSet && !b.x.walk ? Math.min(1, b.x.settle + STEP / SET_FEET) : 0;
  const canPass = lined && (!needsSet || b.x.settle >= 1);
  part(gate, b.x.armed ? "off" : "live", [0, 0.25, z]);
  part(start, guide ? canPass ? "lined" : lined ? "setting" : "unlined" : "off", a);
  part(end, guide ? start.act : "off", next);
  part(open, b.x.armed && ready ? "open" : "off", net(b, goalieSide(b, from.id)));
  if (canPass && !b.x.passOK && !b.x.demo) tell(w, "line", gate.pos);
  b.x.passOK = Number(canPass);
  if (!lined || b.x.walk) b.x.queued = 0;
  if (canPass && b.x.queued) pass(w, b, from, p);
}
function track(w: World, b: Boss, rate = 15): void {
  const trackId = b.x.ball === PASS ? b.x.receive : b.x.ball === SHOT ? b.x.shooter : active(w).id;
  const side = goalieSide(b, trackId);
  const to = side * (CUP_GOAL_HALF[b.stage - 1] - 0.85);
  const stride = (b.x.ball === SHOT && !b.x.armed ? 38 : rate) * STEP;
  b.pos[0] += clamp(to - b.pos[0], -stride, stride);
  b.x.side = side;
  b.x.lean = clamp((to - b.pos[0]) / 2, -1, 1) * 0.35;
}
function prepareLesson(w: World, b: Boss): void {
  const a = active(w), p = receiver(w, b, a);
  const stand = cupLine(foot(p), foot(a), gateZ(b));
  stand[2] += 0.72;
  const clear = throughGate(foot(p), foot(a), gateZ(b));
  if (clear && Math.abs(p.pos[2] - stand[2]) < 1.1) pass(w, b, p, a);
}
function warn(w: World, b: Boss): void {
  const p = active(w).pos, time = Math.max(1.48, 1.7 * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, p[0], p[2], 2.5, time).id;
  b.x.nextPunt = b.x.elapsed + 10;
  tell(w, "warn", p);
  go(b, "warn", time);
}
function ready(w: World, b: Boss): void {
  track(w, b);
  if (b.x.demo) {
    if (b.x.ball === FOOT && !b.x.demoPass && b.x.elapsed > 0.56) {
      b.x.demoPass = 1;
      b.x.gates = stages(b).length - 1;
      const a = active(w), p = receiver(w, b, a), stand = cupLine(foot(a), foot(p), gateZ(b));
      stand[2] += 0.72;
      feet(a, stand);
      pass(w, b, a, p);
    }
    return;
  }
  if (b.x.ball !== FOOT) return;
  if (b.stage === 1 && wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach", [0, 0, gateZ(b)]);
  }
  if (b.x.teach) {
    prepareLesson(w, b);
    return;
  }
  if (b.stage === 2 && !b.x.faked && b.x.elapsed > 1.15) {
    b.x.faked = 1;
    go(b, "fake", TIME.fake);
    tell(w, "fake");
    return;
  }
  if (b.x.elapsed >= b.x.nextPunt) warn(w, b);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    lineup(w, b);
    reset(w, b);
    go(b, "ready");
    tell(w, "land");
  },
  ready,
  fake(w, b) {
    track(w, b, 6);
    b.x.lean = Math.sin(Math.PI * clamp(b.t / b.dur, 0, 1)) * -b.x.side;
    if (b.t >= b.dur) go(b, "ready");
  },
  gather(w, b) {
    b.x.lean = b.x.side * clamp(b.t / b.dur, 0, 1);
    if (b.t < b.dur) return;
    b.x.diveFrom = b.pos[0];
    go(b, "dive", TIME.dive);
    tell(w, "dive");
  },
  dive(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[0] = b.x.diveFrom + (b.x.side * DIVE_X[b.stage - 1] - b.x.diveFrom) * k;
    if (b.t < b.dur) return;
    go(b, "open", OPEN[b.stage - 1]);
    tell(w, "open", net(b, -b.x.side));
  },
  open(w, b) {
    if (b.x.demo && b.x.ball === FOOT) shoot(w, b, active(w));
    if (b.t < b.dur || b.x.ball === SHOT) return;
    b.x.armed = 0;
    go(b, "recover", TIME.recover);
    tell(w, "recover");
  },
  recover(w, b) {
    track(w, b, 9);
    if (b.t >= b.dur) go(b, "ready");
  },
  save(w, b) {
    track(w, b);
    if (b.t < b.dur) return;
    b.x.armed = 0;
    go(b, "ready");
  },
  warn(w, b) {
    track(w, b);
    if (b.t < b.dur) return;
    const danger = findWarning(w, b.x.m0), u = active(w);
    if (danger && b.x.ball === FOOT && covers(danger, u.pos[0], u.pos[2])) rebound(w, b);
    if (danger) tell(w, "punt", danger.pos);
    clearWarning(w, b);
    go(b, "punt", TIME.punt);
  },
  punt(w, b) {
    track(w, b);
    if (b.t >= b.dur) go(b, "ready");
  },
  goal(w, b) {
    if (b.x.demo || b.t < b.dur) return;
    gotOn(b);
    if (b.stage === 3) {
      for (const p of parts(b)) p.act = "off";
      b.x.armed = b.x.queued = b.x.passOK = b.x.lined = b.x.settle = 0;
      w.state.ball.state = "ready";
      w.state.ball.back = 1;
      go(b, "dizzy");
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
      return;
    }
    b.stage++;
    lineup(w, b);
    reset(w, b);
    go(b, "ready");
  },
  dizzy() {},
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

function moveAttacker(w: World, b: Boss, u: Body, input: Input): void {
  const [x, z] = input.move, d = Math.max(1, hyp(x, z));
  const c = Math.cos(input.camera), s = Math.sin(input.camera);
  const moves = hyp(x, z) > 0.12;
  b.x.walk = Number(moves);
  walk(w, u, moves ? (x * c + z * s) / d : 0, moves ? (x * s - z * c) / d : 0, 7.2, 42);
  const side = goalieSide(b, u.id);
  u.pos[0] = side * clamp(u.pos[0] * side, CUP_LANES.inner, CUP_LANES.outer);
  u.pos[2] = clamp(u.pos[2], CUP_LANES.near, CUP_LANES.far);
  const act = moves ? "move" : "idle";
  if (u.act !== act && (u.act === "idle" || u.act === "move" || (u.dur && u.t >= u.dur))) setAct(u, act);
}
export const keeper: BossRules = {
  intro: 5.4,
  progress: ["gate", "goal", "full"],
  controls: {
    active: onPitch,
    input(w, input, attack, swap) {
      const b = boss(w);
      if (w.state.phase !== "boss" || b.act === "goal") return;
      const a = active(w);
      moveAttacker(w, b, a, input);
      if (b.x.ball !== FOOT) return;
      const p = receiver(w, b, a);
      if (swap || input.pick === p.id) {
        if (finalGate(b) && !b.x.walk && b.x.settle < 1 && throughGate(foot(a), foot(p), gateZ(b))) b.x.queued = 1;
        else pass(w, b, a, p);
      } else if (attack) shoot(w, b, a);
    },
    buttons(w) {
      const b = boss(w);
      if (w.state.phase !== "boss" || b.x.ball !== FOOT || b.act === "goal") return;
      w.state.button = "kick";
      if (b.x.armed) w.state.target = BOSS;
    },
  },
  create(_w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    return {
      id: "keeper", pos: [0, 0, CUP_KEEPER_Z], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.rise, size: 1, solid: 0,
      x: { side: -1, lean: 0, m0: 0, demo: 0, demoPass: 0, ...aidX() },
      parts: ["pass-gate", "pass-start", "pass-end", "open-net"].map(p),
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = 0;
    lineup(w, b);
    reset(w, b);
    go(b, "ready");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of parts(b)) p.t += STEP;
    if (onPitch(w) && b.act !== "enter") {
      b.x.elapsed += STEP;
      if (w.state.phase === "boss") stepAid(w, b);
      moveBall(w, b);
    }
    ACTS[b.act]?.(w, b);
    if (onPitch(w) && b.act !== "enter") {
      preview(w, b);
      sidelines(w, b);
    }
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
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  across(w, u) {
    const b = boss(w);
    if (!onPitch(w) || b.act === "enter") return null;
    if (b.x.ball === PASS && b.x.receive === u.id) return [b.x.tx, 0, b.x.tz + 0.72];
    if (b.x.teach && b.x.ball === FOOT) {
      const stand = cupLine(foot(u), foot(active(w)), gateZ(b));
      stand[2] += 0.72;
      return stand;
    }
    return home(goalieSide(b, u.id));
  },
  show(w) {
    return [boss(w).pos, [0, 0, CUP_HOME.z]];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    const b = boss(w);
    b.size = SMALL;
    go(b, "flying");
  },
  plopped(w) {
    const b = boss(w);
    b.size = 1;
    go(b, "dizzy");
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || b.act === "goal") return null;
    if (b.x.ball === REBOUND) return { hint: "cup-rebound", at: w.state.ball.pos };
    if (b.x.ball !== FOOT) return null;
    if (b.x.armed) return { hint: "cup-shoot", at: net(b, goalieSide(b, active(w).id)), first: true };
    if (b.x.passOK) return { hint: "cup-pass", at: [0, 0, gateZ(b)] };
    if (b.x.lined && finalGate(b)) return { hint: "cup-set", at: active(w).pos };
    const a = active(w), target = foot(receiver(w, b, a)), p = cupLine(foot(a), target, gateZ(b));
    p[2] += 0.72;
    return { hint: "cup-line", at: p };
  },
};
