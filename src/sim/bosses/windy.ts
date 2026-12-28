/** A real putt through turning sails, moving bridge and the mill's roof chute. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { clamp, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const WINDY_TEE: V3 = [0, 0.30, 7.30];
export const WINDY_STANCE: V3 = [0, 0, 9.15];
export const WINDY_SAILS: V3[] = [[0, 2.25, 1.25], [0, 2.25, -3.12]];
export const WINDY_BRIDGE: V3 = [0, 0, -1.24];
export const WINDY_DOOR: V3 = [0, 0.45, -6.15];
export const WINDY_ROOF: V3 = [0, 3.45, -7.55];
const HOME: V3 = [0, 0, -7.52], FLOWER: V3 = [-2.05, 0, 7.38];
const BALL = 0, GUIDE = 1, SAIL = 2, BRIDGE = 4, FAN = 5, DOOR = 6, ROOF = 7, TEE = 8;
const SPEED = 12.05, SAIL_RADIUS = 2.20, BALL_RADIUS = 0.24, SMALL = 0.47;
const DROP = 0.52, OUT = 0.53, QUARTER = Math.PI / 2;
const OMEGA = [0.65, 0.79, 0.88], WIDTH = [0.25, 0.30, 0.34];
const OUTSIDE = new Set(["dizzy", "carried", "flying", "jailed"]);
const FIT = new Set(["idle", "move", "cheer", "swapIn", "kick"]);
const bOf = (w: World) => w.state.boss!;
const ball = (b: Boss) => b.parts![BALL];
const tee = (b: Boss) => b.parts![TEE].pos;
const stance = (b: Boss) => b.parts![GUIDE].pos;
const tell = (w: World, what: string, pos: V3 = bOf(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: bOf(w).stage });

type Part = NonNullable<Boss["parts"]>[number];
const make = (id: string, pos: V3, act: string, heading = Math.PI): Part => ({ id, pos: at(pos), act, heading, t: 0, dur: 0 });
function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}
function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}
function fit(u: Body): boolean {
  return isFit(u) && u.carries === undefined && FIT.has(u.act);
}
const travel = (b: Boss, z: number) => (tee(b)[2] - z) / SPEED;
const sailDelay = (z: number) => (WINDY_SAILS[0][2] - z) / SPEED;
const EXIT_Z = WINDY_DOOR[2] + 1.02;
const DOOR_LINE = (WINDY_DOOR[2] - WINDY_ROOF[2]) / (EXIT_Z - WINDY_ROOF[2]);
const CHUTE_T = DROP + OUT * DOOR_LINE;

function phase(b: Boss, t: number): number {
  return b.x.offset + t * OMEGA[b.stage - 1] + 0.072 * Math.sin(t * 0.81);
}
function angleOf(b: Boss, i: number, t: number): number {
  return phase(b, t - sailDelay(WINDY_SAILS[i][2])) + i * 0.058;
}
function opening(angle: number, ray = -Math.PI / 2): number {
  const q = angle - ray;
  return Math.abs(q - Math.round(q / QUARTER) * QUARTER);
}
function bridgeAt(b: Boss, t: number): number {
  const q = opening(phase(b, t - sailDelay(WINDY_BRIDGE[2])) - 0.026);
  return clamp((q - 0.19) / 0.39, 0, 1);
}
function doorAt(b: Boss, t: number): number {
  const q = opening(phase(b, t - sailDelay(WINDY_ROOF[2]) - CHUTE_T) + 0.036);
  return clamp((q - 0.16) / 0.41, 0, 1);
}
function forecast(b: Boss): boolean {
  const t = b.x.clock;
  for (let i = 0; i < b.x.need; i++) {
    const swing = angleOf(b, i, t + travel(b, WINDY_SAILS[i][2]));
    if (opening(swing) < WIDTH[b.stage - 1] + 0.084) return false;
  }
  if (b.stage >= 2 && bridgeAt(b, t + travel(b, WINDY_BRIDGE[2])) < 0.65) return false;
  return b.stage < 3 || doorAt(b, t + travel(b, WINDY_ROOF[2]) + CHUTE_T) >= 0.66;
}

function updateWind(w: World, b: Boss): void {
  const was = b.x.bridge;
  b.x.clock += STEP;
  b.x.angle = angleOf(b, 0, b.x.clock);
  b.x.angle2 = angleOf(b, 1, b.x.clock);
  b.x.bridge = b.stage >= 2 ? bridgeAt(b, b.x.clock) : 0;
  b.x.door = b.stage === 3 ? doorAt(b, b.x.clock) : 1;
  b.x.clearShot = Number(forecast(b));
  b.parts![SAIL].heading = b.x.angle;
  b.parts![SAIL + 1].heading = b.x.angle2;
  b.parts![FAN].heading = angleOf(b, 0, b.x.clock + travel(b, WINDY_SAILS[0][2]));
  mark(b.parts![FAN], b.x.clearShot ? "gap" : "turn");
  mark(b.parts![DOOR], b.x.door >= 0.55 ? "open" : "shut");
  if (b.stage >= 2) {
    mark(b.parts![BRIDGE], b.x.bridge >= 0.61 ? "up" : "down");
    if (was < 0.61 && b.x.bridge >= 0.61 && ball(b).act === "roll") tell(w, "lift", WINDY_BRIDGE);
  }
}

function beginBall(b: Boss): void {
  const p = ball(b);
  p.pos = at(tee(b));
  p.heading = 0;
  b.x.passed = b.x.blocked = b.x.roll = 0;
  mark(p, "ready");
  go(b, "ready");
}

function setRound(w: World, b: Boss): void {
  Object.assign(b.x, {
    demo: 0, actor: active(w).id, putts: b.stage - 1, clearShot: 0, need: b.stage === 3 ? 2 : 1,
    angle: 0, angle2: 0, bridge: 0, door: 1, clock: 0, offset: [0.15, 0.72, 1.25][b.stage - 1],
    vx: 0, vz: -SPEED, passed: 0, blocked: 0, roll: 0, fromX: 0, fromY: 0, fromZ: 0, attack: 0, teach: 0,
  });
  b.pos = at(HOME);
  b.heading = Math.PI;
  b.size = 1;
  const back = b.stage === 2 ? 2.60 : 0;
  const shift = (pos: V3): V3 => [pos[0], pos[1], pos[2] + back];
  const teePos = shift(WINDY_TEE), fanPos = shift(FLOWER);
  b.parts = [make("ball", teePos, "ready", 0), make("guide", shift(WINDY_STANCE), "tee"),
    make("sail", WINDY_SAILS[0], "turn", 0), make("sail", WINDY_SAILS[1], b.stage === 3 ? "turn" : "off", 0),
    make("bridge", WINDY_BRIDGE, b.stage >= 2 ? "down" : "off"), make("flower", fanPos, "turn", 0),
    make("door", WINDY_DOOR, "open"), make("roof", WINDY_ROOF, b.stage === 3 ? "ready" : "off"),
    make("tee", teePos, "ready")];
  beginBall(b);
}

function canPutt(b: Boss, u: Body): boolean {
  if (ball(b).act !== "ready") return false;
  const target = tee(b), x = u.pos[0] - target[0], z = u.pos[2] - target[2], d = hyp(x, z);
  if (d < 0.76 || d > 4.0 || z < 0.46) return false;
  return flatDist(u.pos, stance(b)) <= (b.stage === 1 && b.x.shows ? 1.52 : 1.22) || Math.abs(x / d) < 0.37;
}

function moveHero(w: World, u: Body, input: Input): void {
  const [x, z] = input.move, n = hyp(x, z), moving = fit(u) && n > HERO.deadZone;
  const scale = moving ? Math.max(1, n) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / scale, vz = (x * s - z * c) / scale;
  walk(w, u, vx, vz, HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!fit(u) || (u.act === "kick" && u.t < u.dur)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(vx, vz), STEP * HERO.turn);
  const act = moving ? "move" : "idle";
  if (u.act !== act) setAct(u, act);
}

function putt(w: World, b: Boss, u: Body): void {
  const help = flatDist(u.pos, stance(b)) <= (b.stage === 1 && b.x.shows ? 1.52 : 1.22);
  const target = tee(b), d = flatDist(u.pos, target), x = help ? 0 : (target[0] - u.pos[0]) / d;
  b.x.vx = SPEED * x;
  b.x.vz = -SPEED * Math.sqrt(1 - x * x);
  b.x.roll = b.x.passed = 0;
  ball(b).heading = headingOf(b.x.vx, b.x.vz);
  mark(ball(b), "roll", 2.18);
  u.heading = headingOf(target[0] - u.pos[0], target[2] - u.pos[2]);
  setAct(u, "kick", 0.24);
  go(b, "roll");
  tell(w, "putt", target);
}

function miss(w: World, b: Boss, why: number): void {
  const p = ball(b);
  b.x.blocked = why;
  [b.x.fromX, b.x.fromY, b.x.fromZ] = p.pos;
  mark(p, "gutter", 0.97);
  go(b, "miss", 0.97);
  tell(w, "miss", p.pos);
}

function score(w: World, b: Boss): void {
  if (!b.x.demo) {
    b.x.putts = b.stage;
    gotOn(b);
    calmDown(w);
  }
  mark(ball(b), "off");
  mark(b.parts![GUIDE], "off");
  go(b, "score", b.stage === 3 ? 1.31 : 0.91);
  tell(w, "goal", WINDY_DOOR);
}

function liftHeight(b: Boss, z: number): number {
  if (b.stage < 3) return WINDY_TEE[1];
  const t = clamp((-4.39 - z) / (-4.39 - WINDY_ROOF[2]), 0, 1);
  // A spring launches the ball over the gable, then gravity drops it into the slot.
  return WINDY_TEE[1] + (WINDY_ROOF[1] - WINDY_TEE[1]) * t + 13 * t * (1 - t);
}

function roll(w: World, b: Boss): void {
  const p = ball(b), x = p.pos[0], z = p.pos[2], dx = b.x.vx * STEP, dz = b.x.vz * STEP;
  const atZ = (line: number) => z > line && z + dz <= line;
  const atX = (line: number) => x + dx * (line - z) / dz;
  for (let i = 0; i < b.x.need; i++) {
    const gate = WINDY_SAILS[i];
    if (!atZ(gate[2])) continue;
    const hitX = atX(gate[2]), y = liftHeight(b, gate[2]);
    const radial = hyp(hitX - gate[0], y - gate[1]);
    const gap = opening(b.parts![SAIL + i].heading, Math.atan2(y - gate[1], hitX - gate[0]));
    if (radial <= SAIL_RADIUS + BALL_RADIUS && gap <= WIDTH[b.stage - 1]) {
      p.pos = [hitX, y, gate[2]];
      return miss(w, b, i + 1);
    }
    b.x.passed |= 1 << i;
    tell(w, "sail", [hitX, y, gate[2]]);
  }
  if (b.stage >= 2 && atZ(WINDY_BRIDGE[2])) {
    if (b.x.bridge < 0.61 || Math.abs(atX(WINDY_BRIDGE[2])) > 0.91) {
      p.pos = [atX(WINDY_BRIDGE[2]), WINDY_TEE[1], WINDY_BRIDGE[2]];
      return miss(w, b, 3);
    }
    b.x.passed |= 4;
    tell(w, "bridge", WINDY_BRIDGE);
  }
  if (b.stage === 3 && atZ(-4.39)) {
    const toward = atX(WINDY_ROOF[2]);
    // Spring rails steer an accepted shot into the 82 cm slot.
    if (Math.abs(toward) <= .77) b.x.vx = (toward * .18 - atX(-4.39)) * b.x.vz / (WINDY_ROOF[2] + 4.39);
  }
  const target = b.stage === 3 ? WINDY_ROOF : WINDY_DOOR;
  if (atZ(target[2])) {
    const hitX = atX(target[2]);
    p.pos = [hitX, b.stage === 3 ? WINDY_ROOF[1] : WINDY_TEE[1], target[2]];
    const sails = (1 << b.x.need) - 1;
    const need = sails | (b.stage >= 2 ? 4 : 0);
    if ((b.x.passed & need) !== need || Math.abs(hitX) > 0.77) return miss(w, b, 4);
    if (b.stage < 3) {
      tell(w, "door", WINDY_DOOR);
      return score(w, b);
    }
    b.x.fromX = p.pos[0] = clamp(hitX, -.15, .15);
    mark(p, "roof", DROP);
    go(b, "roof", DROP);
    tell(w, "roof", p.pos);
    return;
  }
  p.pos = [b.stage === 3 && atZ(-4.39) ? atX(-4.39) + b.x.vx * (z + dz + 4.39) / b.x.vz : x + dx, liftHeight(b, z + dz), z + dz];
  b.x.roll += hyp(dx, dz);
  if (Math.abs(p.pos[0]) >= 1.28 || p.t > p.dur) miss(w, b, 5);
}

function chute(w: World, b: Boss): void {
  const p = ball(b), t = clamp(b.t / b.dur, 0, 1);
  if (b.act === "roof") {
    p.pos = [b.x.fromX, WINDY_ROOF[1] + (WINDY_TEE[1] - WINDY_ROOF[1]) * t * t, WINDY_ROOF[2]];
    if (t >= 1) {
      mark(p, "door", OUT);
      go(b, "door", OUT);
    }
    return;
  }
  const z = WINDY_ROOF[2] + (EXIT_Z - WINDY_ROOF[2]) * t;
  if (p.pos[2] < WINDY_DOOR[2] && z >= WINDY_DOOR[2]) {
    p.pos = [b.x.fromX * (1 - DOOR_LINE), WINDY_TEE[1], WINDY_DOOR[2]];
    if (b.x.door < 0.55) return miss(w, b, 4);
    tell(w, "door", WINDY_DOOR);
  }
  p.pos = [b.x.fromX * (1 - t), WINDY_TEE[1], z];
  if (t >= 1) score(w, b);
}

function gutter(w: World, b: Boss): void {
  const p = ball(b), t = clamp(b.t / b.dur, 0, 1), side = b.x.fromX < -0.08 ? -1 : 1;
  const lateral = Math.sin(Math.PI * t) ** 0.67;
  p.pos = [b.x.fromX * (1 - t) + side * 1.66 * lateral, WINDY_TEE[1] + (b.x.fromY - WINDY_TEE[1]) * (1 - t) ** 3,
    b.x.fromZ + (tee(b)[2] - b.x.fromZ) * t];
  p.heading = Math.PI;
  if (t >= 1) {
    beginBall(b);
    tell(w, "return", tee(b));
  }
}

function guide(b: Boss, u: Body): void {
  const p = b.parts![GUIDE];
  if (b.act === "score" || ["roll", "roof", "door"].includes(b.act)) return mark(p, "off");
  if (flatDist(u.pos, stance(b)) > 1.22) return mark(p, "tee");
  mark(p, b.x.clearShot && ball(b).act === "ready" ? "putt" : "wait");
}

function playRound(w: World, b: Boss, u: Body): void {
  updateWind(w, b);
  if (b.act === "ready" && b.x.attack && fit(u) && canPutt(b, u)) putt(w, b, u);
  else if (b.act === "roll") roll(w, b);
  else if (b.act === "miss") gutter(w, b);
  else if (b.act === "roof" || b.act === "door") chute(w, b);
  guide(b, u);
}

export const windy: BossRules = {
  intro: 6.15,
  progress: ["putt", "sail", "bridge", "roof", "door", "goal"],
  create(w, stage) {
    const b: Boss = { id: "windy", pos: at(HOME), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.72, size: 1, solid: 0, x: { ...aidX() } };
    setRound(w, b);
    go(b, "enter", 0.72);
    return b;
  },
  begin(w) {
    setRound(w, bOf(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && ["bossIntro", "boss"].includes(w.state.phase) && !OUTSIDE.has(bOf(w).act);
    },
    input(w, input, attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = bOf(w);
      b.x.attack = Number(attack);
      if (swap || input.pick != null) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && fit(u)) play(w, u);
      }
      moveHero(w, active(w), input);
    },
    buttons(w) {
      const b = bOf(w), u = active(w);
      if (w.state.phase === "boss" && fit(u) && canPutt(b, u)) {
        w.state.button = "kick";
        w.state.target = -2;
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
    if (OUTSIDE.has(b.act) || w.state.phase === "lost") return;
    if (b.act === "score") {
      if (b.x.demo || b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        setRound(w, b);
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
        go(b, "ready");
        tell(w, "land");
      }
      b.x.attack = Number(forecast(b) && flatDist(mate.pos, stance(b)) <= 0.84);
      return playRound(w, b, mate);
    }
    const u = active(w);
    b.x.actor = u.id;
    stepAid(w, b);
    if (b.stage === 1 && !b.x.shows && w.tune.aid > 0 && b.x.vain >= 22 && w.cheek.idle < 2) {
      beginLesson(b);
      tell(w, "teach", stance(b));
    }
    playRound(w, b, u);
  },
  spots: () => [],
  bulks(w) {
    const b = bOf(w);
    return OUTSIDE.has(b.act) ? [] : [{ x: b.pos[0], z: b.pos[2], half: 0, front: 1.12, back: 1.12, heading: b.heading }];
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
    if (w.state.phase !== "bossIntro" || b.stage !== 1 || w.state.brief) return null;
    return b.act === "score" ? u.pos : stance(b);
  },
  show(w) {
    const b = bOf(w);
    return OUTSIDE.has(b.act) ? [b.pos] : [b.pos, stance(b), ball(b).pos];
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
    go(b, "jailed", 2.39);
    tell(w, "end");
  },
  hint(w) {
    const b = bOf(w), p = b.parts![GUIDE];
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || p.act === "off") return null;
    return { hint: `windy-${p.act}`, at: p.pos, first: true };
  },
};
