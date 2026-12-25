/**
 * The folded-paper dragon. Before each attack one flap of him opens: a wing, the fan behind his head, or the tail. Leave the red floor and kick the open flap: it folds in, and that attack is gone.
 * Sprinkles do the same from close by, and hold it shut.
 * When all flaps are in he is a parcel, and parcels can be carried.
 *
 * SIZE. 1 in the arena, 0.55 when he is carried. `pos` is his middle on the ground. He stays within 4 m of (0, -3).
 *
 * ACTS (boss.act)
 *   enter 3.4 (1.8 after a loss)   he folds himself. Then the show: two wings open, the ball of the heroes folds each of them in, and he is a parcel for a moment (intro, nobody can be hurt)
 *   still        he strolls and looks at the hero
 *   (stage 3: his right wing is crumpled and stays in, so left wing, fan and tail are to fold)
 *   feint 0.7    stage 3: a flap twitches open, and it is not the one. No sign on it
 *   lift 2.6     the flap x.lift is open, and the floor is red
 *   gust 1.4 (a wing), blow 1.5 (the fan), sweep 1.5 (the tail)    the attack. The floor stays red as long as it hits
 *   hang 5.5     out of breath, and the flap hangs open. Only 2 for whoever hammers the buttons
 *   fold 0.7     a kick has folded it in. rustle 0.7: a kick somewhere else, in vain. unfold 0.8: folded flaps jump open again
 *   pack 1.2     the last one is in. Then dizzy, carried, flying, jailed, slip 3
 *
 * PARTS: the four flaps, where a kick reaches them: id "wingL", "wingR", "fan", "tail", their unit numbers are -2 to -5. act: "in", "calm", "open".
 *
 * X: lift (1 HIS left wing, 2 right wing, 3 fan, 4 tail), inL, inR, inF, inT (1: folded in for good), reach (length of the roll, from his middle), tx, tz (where he looks), m0 (his warning), glue1 to glue4 (1: sprinkles hold that flap shut: it never jumps open by itself or from a rustle).
 *    Own memory: rest (seconds until the next lift), vain (seconds without a parcel), last (the flap before), seen (the last kick), wakes, show (the step of the show, 0: none), next (the flap after a feint), hold1 to hold4 (seconds of hammering until that flap jumps open).
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { canKick, kick } from "../ball.ts";
import { fitOnes } from "../cheek.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { sendHunter, win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { keepOpen } from "./move.ts";

const SMALL = 0.55;
const HOME = { x: 0, z: -3, r: 3.6 };
const TIME = { enter: 3.4, brief: 1.8, feint: 0.7, lift: 2.6, gust: 1.4, blow: 1.5, sweep: 1.5, fold: 0.7, rustle: 0.7, unfold: 0.8, pack: 1.2, slip: 3 };
/** The attack of each flap, and from when to when it hits. */
const HITS: Record<string, [number, number]> = { gust: [0.2, 1], blow: [0.2, 0.9], sweep: [0.15, 1] };
const ATTACKS = ["", "gust", "gust", "blow", "sweep"];
/** From farther away no kick folds a flap: otherwise somebody could stand where nothing reaches him. */
const KICK = 11;
const WING = { wide: 3.6, far: 11, turn: 0.45 };
const ROLL = { wide: 2.4, far: 9.5, from: 1.3 };
const TAIL = 5.2;
const BODY = 1.4;
/** Where a kick reaches a flap: to his left, ahead of him, and its radius. */
const PLACE = [[0, 0, 0], [2.3, 0.2, 1], [-2.3, 0.2, 1], [0, 0.2, 1.1], [2.1, -0.8, 1]];
const KEYS = ["", "inL", "inR", "inF", "inT"];
const NAMES = ["", "wingL", "wingR", "fan", "tail"];
/** For each stage: how many flaps (of the four in stage 3 one is in from the start), and how long an open one hangs. */
const FLAPS = [2, 3, 4];
const HANG = 5.5;
/** A folded flap stays in. But after so many seconds of hammering he has shaken it loose. */
const HOLD = 3;
/** After so many seconds in vain flaps hang longer. */
const EASY = { from: 20, to: 80, hang: 2 };
/** Somebody has put the tablet down: he waits so long. Waiting for the next flap is not that. */
const BREAK = { from: 8, to: 18 };
/** Two kicks in vain so soon after each other shake a folded flap loose. */
const SHAKE = 5;
const HAMMERS = 5;
/** Between two flaps. The player only waits then, so it is never long, unless few heroes are left or the played one is in danger. */
const PAUSE = { least: 0.8, most: 4, weak: 14 };
/** The red floor stops turning with the hero so much earlier than at other bosses: a slow one gets off it. */
const LOCK = 1.1;
/** Seconds before the first flap opens, when he comes without his show. */
const BREATH = 4;

const boss = (w: World) => w.state.boss!;
const CALM = new Set(["still", "feint"]);
const OPEN = new Set(["lift", "gust", "blow", "sweep", "hang"]);
const AWAKE = new Set([...CALM, ...OPEN, "fold", "rustle", "unfold"]);
const GONE_AWAY = new Set(["carried", "flying", "jailed", "slip"]);
const idOf = (flap: number) => -1 - flap;

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
/** 0 to 1: how much help he gets, because it was in vain for long. */
const patience = (b: Boss) => clamp((b.x.vain - EASY.from) / (EASY.to - EASY.from), 0, 1);
/** The flap that is open now, or 0. */
const opened = (b: Boss) => (OPEN.has(b.act) ? b.x.lift : 0);
const allIn = (b: Boss) => KEYS.slice(1, 1 + FLAPS[b.stage - 1]).every((k) => b.x[k] > 0);

function calm(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** Where the flaps are. */
function place(b: Boss): void {
  const x = dirX(b.heading);
  const z = dirZ(b.heading);
  b.parts!.forEach((p, i) => {
    const [side, ahead] = PLACE[i + 1];
    p.pos[0] = b.pos[0] + (z * side + x * ahead) * b.size;
    p.pos[2] = b.pos[2] + (-x * side + z * ahead) * b.size;
    p.act = b.x[KEYS[i + 1]] ? "in" : opened(b) === i + 1 ? "open" : "calm";
  });
}

// --- What he does

function toHero(w: World, b: Boss, speed = 5, off = 0): void {
  const a = active(w).pos;
  b.x.tx = a[0];
  b.x.tz = a[2];
  b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]) + off, speed * STEP);
}
/** He turns the open wing to the hero, and the floor turns with him, until about a second and a half before he strikes. */
function point(w: World, b: Boss): void {
  const flap = b.x.lift;
  toHero(w, b, 6, flap === 1 ? WING.turn : flap === 2 ? -WING.turn : 0);
  mark(w, b);
}
function mark(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  if (!m) return;
  if (m.shape.kind === "ring") {
    m.pos[0] = b.pos[0];
    m.pos[2] = b.pos[2];
    return;
  }
  const a = active(w).pos;
  const wing = b.x.lift < 3;
  const from = wing ? PLACE[b.x.lift][0] * 0.6 : 0;
  const x0 = b.pos[0] + dirZ(b.heading) * from;
  const z0 = b.pos[2] - dirX(b.heading) * from;
  const h = wing ? b.x.aim : b.heading;
  if (wing) b.x.aim = headingOf(a[0] - x0, a[2] - z0);
  const x = dirX(wing ? b.x.aim : h);
  const z = dirZ(wing ? b.x.aim : h);
  const far = Math.max(4, cast(w.ground, x0, z0, x, z, wing ? WING.far : ROLL.far, 0.4, "ball"));
  if (!wing) b.x.reach = far;
  m.pos[0] = x0 + x * ROLL.from;
  m.pos[2] = z0 + z * ROLL.from;
  m.shape.to[0] = x0 + x * far;
  m.shape.to[2] = z0 + z * far;
}
/** Which flap comes next. Never the same one twice, when there is another. */
function choose(w: World, b: Boss): number {
  const free = [1, 2, 3, 4].slice(0, FLAPS[b.stage - 1]).filter((i) => !b.x[KEYS[i]]);
  const other = free.filter((i) => i !== b.x.last);
  return w.rnd.pick(other.length ? other : free);
}
function lift(w: World, b: Boss, flap: number): void {
  b.x.lift = b.x.last = flap;
  // Before the warning, because the sound asks for it.
  go(b, "lift", Math.max(TIME.lift, w.tune.bossWarn));
  const a = active(w).pos;
  const m = flap === 4 ? warnRing(w, b.pos[0], b.pos[2], TAIL, b.dur) : warnLine(w, b.pos, a[0], a[2], flap === 3 ? ROLL.wide : WING.wide, b.dur);
  b.x.m0 = m.id;
  point(w, b);
}
const pause = (w: World) => clamp(w.tune.bossRest - 1.2, PAUSE.least, active(w).cracked || fitOnes(w) < 3 ? PAUSE.weak : PAUSE.most);
const may = (w: World, b: Boss) => !(w.cheek.idle > BREAK.from && w.cheek.idle < BREAK.to) && w.state.phase === "boss" && b.x.rest <= 0 && w.state.warnings.length === 0 && active(w).act !== "squashed";

/** Slowly round the middle of the sheet, a little towards the hero and not into his face. */
function stroll(w: World, b: Boss): void {
  const a = active(w).pos;
  const x = a[0] - HOME.x;
  const z = a[2] - HOME.z;
  const d = hyp(x, z) || 1;
  const r = clamp(d - 7.5, -HOME.r, HOME.r);
  const gx = HOME.x + (x / d) * r - b.pos[0];
  const gz = HOME.z + (z / d) * r - b.pos[2];
  const l = hyp(gx, gz);
  if (l < 0.3) return;
  const step = Math.min(l, 1.8 * STEP);
  b.pos[0] += (gx / l) * step;
  b.pos[2] += (gz / l) * step;
}
/** The ball is on its way to the open flap: nothing closes before it arrives. */
const coming = (w: World, b: Boss) => w.state.ball.state === "flying" && opened(b) > 0 && w.kick.at === idOf(b.x.lift);

function attack(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  const [from, to] = HITS[b.act];
  if (m && b.t >= from) for (const u of units(w)) if (u.side === "hero" && covers(m, u.pos[0], u.pos[2])) hitHero(w, u, b.act);
  if (m && b.t >= to) calm(w, b);
  if (b.t < b.dur || coming(w, b)) return;
  hang(w, b);
}
function hang(w: World, b: Boss): void {
  calm(w, b);
  go(b, "hang", w.cheek.vain >= HAMMERS ? 2 : HANG + EASY.hang * patience(b) + 1.5 * Math.max(0, w.tune.ease));
  tell(w, "hang");
}
function rest(w: World, b: Boss): void {
  b.x.lift = 0;
  b.x.rest = pause(w);
  go(b, "still");
}
function foldIn(w: World, b: Boss): void {
  const flap = b.x.lift;
  calm(w, b);
  b.x[KEYS[flap]] = 1;
  b.x[`hold${flap}`] = HOLD;
  go(b, "fold", TIME.fold);
  tell(w, "fold", b.parts![flap - 1].pos);
}
function unfold(b: Boss): void {
  for (let i = 1; i <= 4; i++) b.x[KEYS[i]] = b.x[`glue${i}`] = 0;
  // In stage 3 one wing is crumpled and stays in: three flaps are left, and the tail is one of them.
  if (b.stage === 3) b.x.inR = b.x.glue2 = 1;
}

/** A kick in vain. One is nothing, but whoever only hammers shakes his folded flaps loose again. */
function rustle(w: World, b: Boss): void {
  tell(w, "rustle");
  const soon = b.x.shaken > 0;
  b.x.shaken = SHAKE;
  if (b.act !== "still" && b.act !== "rustle") return;
  const flap = soon ? [1, 2, 3, 4].find((i) => b.x[KEYS[i]] && !b.x[`glue${i}`]) : undefined;
  if (!flap) return go(b, "rustle", TIME.rustle);
  b.x[KEYS[flap]] = 0;
  b.x.lift = flap;
  go(b, "unfold", TIME.unfold);
  tell(w, "unfold");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(_w, b) {
    if (b.t >= b.dur) go(b, "still");
  },
  still(w, b) {
    toHero(w, b, 3);
    if (b.x.show) return show(w, b);
    stroll(w, b);
    if (again(w, b)) return;
    if (!may(w, b)) return;
    const flap = choose(w, b);
    const others = [1, 2, 3, 4].filter((i) => i !== flap && !b.x[KEYS[i]]);
    if (b.stage < 3 || !others.length || w.rnd() < 0.4) return lift(w, b, flap);
    b.x.next = flap;
    b.x.lift = w.rnd.pick(others);
    go(b, "feint", TIME.feint);
    tell(w, "feint");
  },
  feint(w, b) {
    toHero(w, b, 3);
    if (b.t >= b.dur) lift(w, b, b.x.next);
  },
  lift(w, b) {
    if (b.x.show) return show(w, b);
    if (b.dur - b.t > w.tune.commit + LOCK) point(w, b);
    if (b.t < b.dur) return;
    go(b, ATTACKS[b.x.lift], TIME[ATTACKS[b.x.lift] as "gust"]);
    tell(w, b.act);
  },
  gust: attack,
  blow: attack,
  sweep: attack,
  hang(w, b) {
    if (b.t >= b.dur && !coming(w, b)) rest(w, b);
  },
  fold(w, b) {
    if (b.t < b.dur) return;
    if (b.x.show) return show(w, b);
    if (!allIn(b)) return rest(w, b);
    go(b, "pack", TIME.pack);
    tell(w, "pack");
  },
  rustle(w, b) {
    if (b.t >= b.dur) go(b, "still");
    else toHero(w, b, 2);
  },
  unfold(w, b) {
    if (b.t < b.dur) return;
    if (b.x.show) return show(w, b);
    go(b, "still");
    b.x.rest = Math.max(b.x.rest, 1);
  },
  pack(w, b) {
    if (b.t < b.dur) return;
    b.x.lift = 0;
    if (b.x.show) return go(b, "dizzy", 1);
    go(b, "dizzy", 6.5 + Math.min(3, 1.5 * b.x.wakes) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "parcel");
  },
  dizzy(w, b) {
    home(w, b);
    if (b.t < b.dur) return;
    unfold(b);
    b.pos[1] = 0;
    b.size = 1;
    go(b, "unfold", TIME.unfold);
    tell(w, b.x.show ? "unfold" : "wake");
    if (!b.x.show) b.x.wakes++;
    b.x.rest = 2;
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t < b.dur) return;
    if (b.stage >= 3) {
      if (w.state.phase !== "won") win(w);
      return;
    }
    b.stage++;
    b.x.vain = 0;
    go(b, "slip", TIME.slip);
    tell(w, "slip");
  },
  slip(w, b) {
    if (b.t < b.dur) return;
    b.pos[0] = w.spec.bossStart[0];
    b.pos[1] = 0;
    b.pos[2] = w.spec.bossStart[2];
    toHero(w, b, 99);
    ready(b);
    go(b, "enter", TIME.enter);
    tell(w, "enter");
    if (b.stage === 3) sendHunter(w, 1);
  },
};
function ready(b: Boss): void {
  unfold(b);
  b.size = 1;
  b.x.lift = b.x.last = 0;
  b.x.rest = 1.5;
}
/** Whoever hammers the buttons shakes the folded flaps loose. True when one jumps open. */
function again(w: World, b: Boss): boolean {
  let some = false;
  for (let i = 1; i <= 4; i++) if (b.x[KEYS[i]] && !b.x[`glue${i}`] && b.x[`hold${i}`] <= 0) {
    b.x[KEYS[i]] = 0;
    b.x.lift = i;
    some = true;
  }
  if (!some) return false;
  go(b, "unfold", TIME.unfold);
  tell(w, "unfold");
  return true;
}
/** Somebody has dropped him: he slides to free ground, and to his place on the sheet when he is awake. */
function home(w: World, b: Boss): void {
  const to: V3 = [b.pos[0], 0, b.pos[2]];
  keepOpen(w, to);
  const d = hyp(to[0] - b.pos[0], to[2] - b.pos[2]);
  if (d < 1e-4) return;
  const k = Math.min(1, (8 * STEP) / d);
  b.pos[0] += (to[0] - b.pos[0]) * k;
  b.pos[2] += (to[2] - b.pos[2]) * k;
}

// --- The show: he opens a wing, the ball folds it in, and then the other one

function show(w: World, b: Boss): void {
  if (b.act === "still") {
    if (b.t < 0.5 || b.x.show > 2) return;
    b.x.lift = b.x.show;
    b.x.shot = 0;
    go(b, "lift", 1.6);
    tell(w, "show");
  } else if (b.act === "lift") {
    if (b.t > 0.8 && !b.x.shot) {
      b.x.shot = 1;
      demo(w, b);
    }
    // Something was in the way of the ball: he trips over his own wing.
    if (b.t >= b.dur && !coming(w, b)) foldIn(w, b);
  } else if (b.act === "fold") {
    b.x.show++;
    if (b.x.show > 2) {
      go(b, "pack", TIME.pack);
      tell(w, "demo");
    } else {
      go(b, "still");
      b.t = 0.2;
    }
  } else if (b.act === "unfold") go(b, "still");
}
/** One of the heroes kicks the ball at the open flap. */
function demo(w: World, b: Boss): void {
  if (w.state.ball.state !== "ready") return;
  const a = active(w);
  const u = canKick(a) ? a : units(w).find((v) => v.kind !== "pal" && v.side === "hero" && canKick(v) && isFit(v));
  if (!u) return;
  const p = b.parts![b.x.lift - 1].pos;
  const x = p[0] - u.pos[0];
  const z = p[2] - u.pos[2];
  const d = hyp(x, z);
  if (d < 1 || cast(w.ground, u.pos[0], u.pos[2], x / d, z / d, d - 1, BALL.r, "ball") < d - 1.01) return;
  w.shot.heading = headingOf(x, z);
  kick(w, u);
  w.kick.range = d + 3;
  w.kick.at = idOf(b.x.lift);
}

const some: Spot[] = [];
const flaps = [1, 2, 3, 4].map((i) => makeSpot(idOf(i)));
const solid: Bulk[] = [];
const body = makeBulk(0, BODY);

/** Whoever stands on the red floor is in the wind: from there no kick reaches the flap. */
function windy(w: World, b: Boss): boolean {
  const m = findWarning(w, b.x.m0);
  const a = active(w).pos;
  return m !== undefined && covers(m, a[0], a[2]);
}

export const dragon: BossRules = {
  intro: 12.2,
  create(w, stage) {
    const p = w.spec.bossStart;
    const b: Boss = {
      id: "dragon", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: w.state.brief ? TIME.brief : TIME.enter, size: 1, solid: 0,
      parts: [1, 2, 3, 4].map((i) => ({ id: NAMES[i], pos: [p[0], 1.6, p[2]] as V3, heading: 0, act: "calm", t: 0, dur: 0 })),
      x: { lift: 0, inL: 0, inR: 0, inF: 0, inT: 0, reach: 8, tx: 0, tz: 0, m0: 0, glue1: 0, glue2: 0, glue3: 0, glue4: 0, rest: 0, vain: 0, last: 0, seen: 0, wakes: 0, show: 1, next: 0, shaken: 0, aim: 0, shot: 0, hold1: 0, hold2: 0, hold3: 0, hold4: 0 },
    };
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.show = 0;
    b.x.vain = 0;
    const folded = b.x.inL || (b.x.inR && b.stage < 3) || b.x.lift || b.act === "dizzy";
    ready(b);
    if (folded) go(b, "unfold", TIME.unfold);
    else {
      // After the short entrance he takes as long as after the whole show.
      b.x.rest = BREATH;
      go(b, "still");
    }
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    if (w.state.phase === "boss" && AWAKE.has(b.act)) {
      if (w.cheek.vain < HAMMERS) b.x.vain += STEP;
      b.x.shaken = Math.max(0, b.x.shaken - STEP);
      if (b.act === "still") b.x.rest = Math.max(0, b.x.rest - STEP);
      if (w.cheek.vain >= HAMMERS) for (let i = 1; i <= 4; i++) if (b.x[KEYS[i]]) b.x[`hold${i}`] = Math.max(0, b.x[`hold${i}`] - STEP);
    }
    ACTS[b.act](w, b);
    place(b);
    if (coming(w, b)) {
      // The mark is a promise: the ball flies to the flap, also when he turns.
      const ball = w.state.ball;
      const p = b.parts![b.x.lift - 1].pos;
      const h = headingOf(p[0] - ball.pos[0], p[2] - ball.pos[2]);
      ball.vel[0] = dirX(h) * BALL.speed;
      ball.vel[2] = dirZ(h) * BALL.speed;
    }
    b.solid = b.act === "dizzy" || opened(b) ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    const flap = opened(b);
    if (!flap || b.x.show) return some;
    const s = flaps[flap - 1];
    const p = b.parts![flap - 1].pos;
    if (flatDist(active(w).pos, p) > KICK) return some;
    s.x = p[0];
    s.z = p[2];
    s.r = PLACE[flap][2];
    s.sure = !windy(w, b);
    some.push(s);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (GONE_AWAY.has(b.act)) return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (!AWAKE.has(b.act) || b.x.seen === w.kick.id) return null;
    const flap = opened(b);
    const sure = flap > 0 && w.kick.at === idOf(flap);
    if (flap) {
      const p = b.parts![flap - 1].pos;
      if (distToLine(p[0], p[2], x, z, tx, tz) < PLACE[flap][2] && (sure || (w.kick.gone < KICK && !windy(w, b)))) {
        b.x.seen = w.kick.id;
        say(w, { type: "ballHit", unit: idOf(flap), pos: at(p), row: 0 });
        foldIn(w, b);
        return "hit";
      }
      if (sure) return null;
    }
    if (distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > 1.6) return null;
    b.x.seen = w.kick.id;
    if (!b.x.show) rustle(w, b);
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    const flap = opened(b);
    if (!flap || b.x.show) return false;
    const p = b.parts![flap - 1].pos;
    if (aimed !== idOf(flap) && (windy(w, b) || hyp(p[0] - x, p[2] - z) > r)) return false;
    // Whoever only hammers would glue them all by chance.
    const sticks = w.cheek.vain < HAMMERS;
    b.x[`glue${flap}`] = sticks ? 1 : 0;
    say(w, { type: "ballHit", unit: idOf(flap), pos: at(p), row: 0 });
    foldIn(w, b);
    if (sticks) tell(w, "glue", p);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && !b.x.show && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w, id) => (id < BOSS ? boss(w).parts![-2 - id].pos : boss(w).pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 2.4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", b.stage >= 3 ? 2.4 : 1.3);
    tell(w, b.stage >= 3 ? "end" : "shut");
  },
  hint(w) {
    const b = boss(w);
    if (b.x.show) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    const flap = opened(b);
    if (!flap || windy(w, b)) return null;
    return { hint: canKick(active(w)) ? "kick" : "stick", at: b.parts![flap - 1].pos };
  },
};
