/** The foot on the plate makes a real moment about its axis. The ball rolls downhill. */
import { STEP, type Boss, type TrailDot as Part, type V3 } from "../../contract.ts";
import { approach, clamp, headingOf, hyp, mix, turnTo } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

export const BALANCE_CENTER: V3 = [0, .98, -1.35];
export const PLATE_RADIUS = 6.85;
const C = BALANCE_CENTER, EDGE = PLATE_RADIUS - .09, BALL = .60, SMALL = .49;
const PILLOWS: V3[] = [[7.55, .28, C[2]], [-7.55, .28, C[2]], [5.85, .28, -6.12]];
const LIMIT = .136, MASS = 1.25, HEAVY = .91;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const part = (id: string, pos: V3, act: string, dur = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading: 0 });
const boss = (w: World) => w.state.boss!;
const get = (b: Boss, id: string) => b.parts!.find((p) => p.id === id)!;
const set = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const goalAngle = (b: Boss) => Math.atan2(PILLOWS[b.stage - 1][2] - C[2], PILLOWS[b.stage - 1][0] - C[0]);
const onPlate = (p: V3) => flatDist(p, C) <= PLATE_RADIUS;
const axisX = (b: Boss) => Math.cos(b.x.axis);
const axisZ = (b: Boss) => Math.sin(b.x.axis);
const moment = (b: Boss, pos: V3) => (pos[0] - C[0]) * axisX(b) + (pos[2] - C[2]) * axisZ(b);

export function balanceSurface(x: number, z: number, axis: number, roll: number, level = C[1]): number {
  const side = (x - C[0]) * Math.cos(axis) + (z - C[2]) * Math.sin(axis);
  return Math.max(0, level + side * Math.tan(roll));
}
const surface = (b: Boss, p: V3) => balanceSurface(p[0], p[2], b.x.axis, b.x.roll);

function arrange(b: Boss): void {
  const goal = PILLOWS[b.stage - 1], a = goalAngle(b);
  b.x.axis = b.stage === 3 ? a + .49 * Math.sin(.44) : 0;
  b.x.roll = b.x.rigTime = b.x.vx = b.x.vz = b.x.spin = b.x.load = b.x.bouquet = b.x.wvx = b.x.wvz = 0;
  b.x.tipped = 0;
  b.x.cool = 0;
  const safe: V3 = [-Math.cos(a) * .83, 0, C[2] - Math.sin(a) * .83];
  safe[1] = C[1] + BALL;
  const weight: V3 = [-Math.cos(a) * 4.12, C[1], C[2] - Math.sin(a) * 4.12];
  b.parts = [
    part("plate", C, "roll", PLATE_RADIUS), part("pivot", C, "ready"),
    part("ball", safe, "roll", BALL), part("pillow", goal, "ready", 1.46),
    part("weight", weight, b.stage === 1 ? "off" : "counter", .58),
    part("guide", [0, 1.03, C[2]], "off"), part("bouquet", goal, "off"),
  ];
  b.parts[0].heading = b.x.axis;
  b.x.oldX = safe[0];
  b.x.oldZ = safe[2];
  b.x.ballHomeX = safe[0];
  b.x.ballHomeZ = safe[2];
  b.pos = [safe[0], safe[1] + BALL, safe[2]];
  b.heading = Math.PI;
}
function placeGuide(b: Boss): void {
  const ball = get(b, "ball"), marker = get(b, "guide"), goal = PILLOWS[b.stage - 1];
  if (b.act !== "roll" && b.act !== "enter") {
    set(marker, "off");
    return;
  }
  const fx = axisX(b), fz = axisZ(b), dx = goal[0] - ball.pos[0], dz = goal[2] - ball.pos[2];
  const side = dx * fx + dz * fz, along = Math.abs(side) / Math.max(.1, hyp(dx, dz));
  const wait = b.stage === 3 && flatDist(ball.pos, C) > 4.8 && along < .47;
  const lever = wait ? clamp(-b.x.load / MASS, -5.8, 5.8) : Math.sign(side) * (Math.abs(b.x.load) > 1 ? 6.04 : 5.69);
  marker.pos[0] = C[0] + fx * lever;
  marker.pos[2] = C[2] + fz * lever;
  marker.pos[1] = surface(b, marker.pos) + .05;
  marker.heading = headingOf(dx, dz);
  set(marker, wait ? "level" : Math.abs(b.x.load) > 1 ? "counter" : "tilt");
}
function weightStep(b: Boss): void {
  const p = get(b, "weight");
  if (p.act === "off") return;
  if (p.act === "slide") {
    p.pos[0] += b.x.wvx * STEP;
    p.pos[2] += b.x.wvz * STEP;
    p.t += STEP;
    if (!onPlate(p.pos)) {
      p.pos[1] = approach(p.pos[1], 0, STEP * 2.9);
      if (p.pos[1] <= .01) set(p, "off");
      return;
    }
    if (p.t > .98) set(p, "counter");
  }
  p.pos[1] = surface(b, p.pos);
}
function updatePlate(w: World, b: Boss, hero: Body, demo = false): void {
  const ball = get(b, "ball"), plate = get(b, "plate");
  b.x.rigTime += STEP;
  if (b.stage === 3) {
    const smooth = 1 - .52 * clamp((flatDist(ball.pos, C) - 3.9) / 2.6, 0, 1);
    b.x.axis = goalAngle(b) + smooth * .49 * Math.sin(.88 * b.x.rigTime + .44);
  }
  weightStep(b);
  const weight = get(b, "weight");
  b.x.load = weight.act === "off" || !onPlate(weight.pos) ? 0 : moment(b, weight.pos) * HEAVY;
  const actual = onPlate(hero.pos) && hero.act !== "turned" && hero.act !== "squashed" ? moment(b, hero.pos) * MASS : 0;
  const want = -clamp(.0225 * (actual + (demo ? 0 : b.x.load)), -LIMIT, LIMIT);
  b.x.roll = approach(b.x.roll, want, STEP * .245);
  plate.t = b.x.roll;
  plate.heading = b.x.axis;
  if (Math.abs(b.x.roll) >= .049 && !b.x.tipped) {
    b.x.tipped = 1;
    tell(w, "tilt", hero.pos);
    tell(w, "tip", ball.pos);
  } else if (Math.abs(b.x.roll) < .028) b.x.tipped = 0;
}
function showBall(b: Boss, ball = get(b, "ball")): void {
  ball.t = b.x.spin;
  ball.heading = b.x.axis;
  b.pos[0] = ball.pos[0];
  b.pos[1] = ball.pos[1] + BALL;
  b.pos[2] = ball.pos[2];
  if (hyp(b.x.vx, b.x.vz) > .16) b.heading = turnTo(b.heading, headingOf(b.x.vx, b.x.vz), STEP * 7);
}
function beginFall(w: World, b: Boss, ball: Part): void {
  const goal = get(b, "pillow").pos;
  const reach: V3 = [ball.pos[0] + .36 * b.x.vx, 0, ball.pos[2] + .36 * b.x.vz];
  b.x.fromX = ball.pos[0];
  b.x.fromY = ball.pos[1];
  b.x.fromZ = ball.pos[2];
  if (flatDist(reach, goal) <= 1.79 && hyp(b.x.vx, b.x.vz) < 4.85) {
    go(b, "land", 1.03);
    b.heading = Math.PI;
  }
  else {
    set(ball, "fall");
    go(b, "fall", 1.25);
    tell(w, "fall", ball.pos);
  }
}
function roll(w: World, b: Boss, demo = false): void {
  const p = get(b, "ball"), bend = -22 * Math.sin(b.x.roll), drag = Math.exp(-.57 * STEP);
  const dx = p.pos[0] - C[0], dz = p.pos[2] - C[2];
  // The shallow rim guides wide rolls gently toward the center of the striped lane.
  const angle = goalAngle(b), sx = -Math.sin(angle), sz = Math.cos(angle);
  const side = b.stage === 3 ? 1.14 * (dx * sx + dz * sz) + .53 * (b.x.vx * sx + b.x.vz * sz) : 0;
  b.x.vx = (b.x.vx + (bend * axisX(b) - dx * .115 - side * sx) * STEP) * drag;
  b.x.vz = (b.x.vz + (bend * axisZ(b) - dz * .115 - side * sz) * STEP) * drag;
  p.pos[0] += b.x.vx * STEP;
  p.pos[2] += b.x.vz * STEP;
  p.pos[1] = surface(b, p.pos) + BALL;
  b.x.spin += (b.x.vx * axisX(b) + b.x.vz * axisZ(b)) * STEP / BALL;
  if (hyp(p.pos[0] - b.x.oldX, p.pos[2] - b.x.oldZ) > .91) {
    b.x.oldX = p.pos[0];
    b.x.oldZ = p.pos[2];
    tell(w, "roll", p.pos);
  }
  showBall(b, p);
  if (flatDist(p.pos, C) < EDGE) return;
  if (demo) {
    const r = hyp(dx, dz) || 1;
    p.pos[0] = C[0] + dx / r * (EDGE - .11);
    p.pos[2] = C[2] + dz / r * (EDGE - .11);
    b.x.vx = b.x.vz = 0;
  } else beginFall(w, b, p);
}
function settle(w: World, b: Boss): void {
  const p = get(b, "ball"), home = get(b, "pillow");
  const start: V3 = [b.x.fromX, b.x.fromY, b.x.fromZ];
  if (b.act === "fall") {
    const f = clamp(b.t / b.dur, 0, 1);
    const r = flatDist(start, C) || 1;
    const overshoot = Math.sin(f * Math.PI) * .88;
    const back = clamp((f - .24) / .76, 0, 1);
    p.pos[0] = mix(start[0] + (start[0] - C[0]) / r * overshoot, b.x.ballHomeX, back);
    p.pos[1] = mix(start[1], .60, Math.min(1, f * 3)) + Math.sin(back * Math.PI) * .88 + back * C[1];
    p.pos[2] = mix(start[2] + (start[2] - C[2]) / r * overshoot, b.x.ballHomeZ, back);
    showBall(b, p);
    if (f >= 1) {
      b.x.vx = b.x.vz = 0;
      b.x.oldX = p.pos[0];
      b.x.oldZ = p.pos[2];
      set(p, "roll");
      go(b, "roll");
      tell(w, "return", p.pos);
    }
    return;
  }

  const f = clamp(b.t / .43, 0, 1);
  p.pos[0] = mix(start[0], home.pos[0], f);
  p.pos[1] = mix(start[1], home.pos[1] + .83, f) + Math.sin(Math.PI * f) * .22;
  p.pos[2] = mix(start[2], home.pos[2], f);
  showBall(b, p);
  b.heading = Math.PI;
  if (f >= 1 && p.act !== "cushion") {
    set(home, "cushion");
    set(p, "cushion");
    b.x.vx = b.x.vz = 0;
    b.x.rounds = b.stage;
    tell(w, "land", home.pos);
  }
  if (b.t < b.dur) return;
  if (b.stage < 3) {
    b.stage++;
    arrange(b);
    go(b, "roll");
    if (b.stage === 2) tell(w, "weight", get(b, "weight").pos);
  } else {
    const flowers = get(b, "bouquet");
    flowers.pos = at(p.pos);
    set(flowers, "flip");
    set(p, "off");
    go(b, "flip", 1.12);
    tell(w, "flip", flowers.pos);
  }
}
function flip(w: World, b: Boss): void {
  const cushion = get(b, "pillow").pos, flowers = get(b, "bouquet");
  const f = clamp(b.t / b.dur, 0, 1);
  b.x.bouquet = f;
  flowers.pos[1] = cushion[1] + mix(.83, .27, f) + Math.sin(f * Math.PI) * 1.12;
  b.heading = Math.PI;
  b.pos[1] = (1 - f) * (cushion[1] + 1.43) + f * cushion[1] + Math.sin(f * Math.PI) * .80;
  if (f < 1) return;
  go(b, "dizzy", 18 + w.tune.dizzyMore);
  say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  tell(w, "full");
}

function kicking(w: World): boolean {
  return w.state.phase === "boss" && boss(w).act === "roll" && get(boss(w), "weight").act === "counter";
}
function nearWeight(w: World): boolean {
  const b = boss(w), a = active(w), p = get(b, "weight");
  return w.state.time >= b.x.cool && flatDist(a.pos, p.pos) <= 2.25 && a.carries === undefined && a.act !== "squashed" && a.act !== "turned";
}
const solid = makeBulk(0, .93), bulks = [solid];

export const balance: BossRules = {
  intro: 5.65,
  progress: ["tilt", "roll", "tip", "weight", "land", "flip", "full"],
  create(_w, stage) {
    const b: Boss = {
      id: "balance", pos: at(C), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 1.11, size: 1, solid: 0,
      x: { rounds: stage - 1 },
    };
    arrange(b);
    placeGuide(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    arrange(b);
    go(b, "roll");
    placeGuide(b);
  },
  across(w) {
    const b = boss(w);
    return w.state.phase === "bossIntro" && !w.state.brief ? get(b, "guide").pos : null;
  },
  controls: {
    active: () => false,
    input() {},
    buttons() {},
    floor(w, u) {
      return !LIMP.has(boss(w).act) && onPlate(u.pos) ? surface(boss(w), u.pos) : 0;
    },
  },
  action: {
    active: kicking,
    marked(w) {
      const b = boss(w);
      return nearWeight(w) ? -2 - b.parts!.indexOf(get(b, "weight")) : null;
    },
    press(w) {
      if (!nearWeight(w)) return;
      const b = boss(w), a = active(w), p = get(b, "weight");
      const dx = p.pos[0] - a.pos[0], dz = p.pos[2] - a.pos[2], distance = hyp(dx, dz);
      const h = distance > .10 ? headingOf(dx, dz) : headingOf(p.pos[0] - C[0], p.pos[2] - C[2]);
      a.heading = h;
      setAct(a, "kick", .34);
      b.x.cool = w.state.time + .4;
      b.x.wvx = Math.sin(h) * 5.6;
      b.x.wvz = -Math.cos(h) * 5.6;
      p.heading = h;
      set(p, "slide");
      tell(w, "weight", p.pos);
    },
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    if (w.state.phase === "bossIntro") {
      const mate = partnerOf(w);
      if (!w.state.brief && mate) {
        updatePlate(w, b, mate, true);
        roll(w, b, true);
        placeGuide(b);
      }
      return;
    }
    if (w.state.phase !== "boss") return;
    if (b.act === "roll") {
      updatePlate(w, b, active(w));
      roll(w, b);
    } else if (b.act === "fall" || b.act === "land") {
      b.x.roll = approach(b.x.roll, 0, STEP * .27);
      get(b, "plate").t = b.x.roll;
      weightStep(b);
      settle(w, b);
    } else if (b.act === "flip") flip(w, b);
    else if (b.act === "carried") b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
    else if (b.act === "jailed" && b.t >= b.dur) win(w);
    placeGuide(b);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (b.act !== "dizzy") return [];
    solid.x = b.pos[0];
    solid.z = b.pos[2];
    return bulks;
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) <= reach ? BOSS : null;
  },
  posOf(w, id) { return id === BOSS ? boss(w).pos : get(boss(w), "weight").pos; },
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
    if (kicking(w) && nearWeight(w)) {
      const weight = get(b, "weight");
      if (flatDist(active(w).pos, C) + .18 < flatDist(weight.pos, C)) return { hint: "balance-nudge", at: weight.pos, first: true };
    }
    return p.act === "off" ? null : { hint: "balance-" + p.act, at: p.pos, first: true };
  },
};
