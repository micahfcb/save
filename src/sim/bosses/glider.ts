/**
 * Captain Crease: a paper plane as long as a bus, folded out of one sheet of airmail paper, with a pilot's cap. He flies round and round the fan and thinks nobody can stop him.
 * Turn the fan so that its wind blows to the board of cork. When he crosses the wind it carries him off, and his nose sticks in the board. A kick then costs him a crease: he unfolds, and folds himself again.
 * After the third one nothing holds the paper together: he is a crumpled ball.
 *
 * SIZE. About 4.6 m long and 4 m wide at size 1, `pos` is his middle, and `pos[1]` his height in flight. As a ball he is 2 m thick and lies on the ground. SMALL while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 2.3    a huge sheet of paper sails down and folds itself, fold by fold, into him (after a loss only this, 1.7)
 *   SHOW with `x.demo` 1: `buzz` 1.25 he shoots over the head of the hero and round, `blown`, `stuck` 1.1, `pop` 0.5
 *   climb 1.1    from anywhere back to his circle round the fan
 *   circle       round the fan. `x.phi` is his place on it, as a heading from the fan. KICK THE FAN now
 *   aim          he stands still in the air, looks at the hero, and a line shows where he will dive
 *   swoop        along the line, down to the ground and up again
 *   blown        the wind has him. `x.leg` is the fan whose wind it is. In the second round it hands him over to the second fan
 *   loopy 1.3    there was no board at the end of the wind: he turns a loop, and laughs
 *   stuck 6      his nose is in the board. KICK HERE. A bomb counts too
 *   pop 0.6      nobody has kicked: he pulls his nose out
 *   hit 2.2      a kick has cost him a crease: he unfolds in the air and folds himself again. `x.left` counts without it already
 *   crumple 1.1  the last crease is gone: he crumples into a ball and falls
 *   dizzy        a ball that can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he smooths himself out again
 *
 * STAGES, by `x.left`. 1 (3 left): one fan, the board hangs still. 2: the wind of the fan ends at a second fan, and only that one blows to the board. 3: he is a narrow dart and much faster, and the board flies to the other side when nobody has turned the fan for a while.
 *
 * X: left (creases, 3 to 0), form (0 glider, 1 stunt plane, 2 dart: how he is folded now), phi, leg, board (where the board hangs), demo, m0 (id of his warning), tx, tz (where he looks), roll (he has just dodged a ball: 1 to 0)
 *    own memory: fx, fy, fz, gx, gz (a way: from, to), seen (last kick), waits, wakes, try (seconds since he was free), tried (turns of the wind in vain), rest, hop, lesson, laps, and vain, mash, shows, due, teach (aid.ts)
 *
 * EVENTS { type: "boss", what }
 *   sheet, fold (four times), ready, buzz, climb, aim, swoop, over (he misses or hits, and rises again), blown, relay (the second fan has him), stuck, loopy, pop, crease, bare (the last one is gone), refold, crumple, full (he can be lifted),
 *   hop (the board flies to the other side), click (a fan was turned), aimed (and now it is right), dodge (a ball in vain), teach, wake, end. In the waves: whoosh, splat (wind.ts).
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { BOARDS, FANS, LOOP, MEET } from "../../worlds/papersky.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { cast } from "../ground.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { ballAtFan, blows, bombAtFan, boardThere, fanSpots, fanThere, inWind, laneOf, setSky, skyOf, stepSky, turnFan, wrongFan } from "../wind.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

export const SMALL = 0.42;
export const CREASES = 3;
/** Half of his width, for kicks. How high he flies. So far from the board is his middle when his nose sticks in it. */
const R = 1.6;
export const HIGH = 2.1;
export const NOSE = 2.35;
const TIME = { enter: 2.3, brief: 1.7, buzz: 1.25, demoStuck: 1.1, demoPop: 0.5, climb: 1.1, loopy: 1.3, stuck: 6, pop: 0.6, hit: 2.2, crumple: 1.1 };
/** Meters in a second on his circle, by stage, in the wind, and in the dive. */
const FLIES = [8.5, 9.5, 13];
const GUST = 17;
const DIVE = 21;
/** Seconds on his circle until he dives, by stage. */
const REST = [6.4, 6.4, 6];
const LANE = { least: 9, past: 3, most: 24, w: 2.4 };
const FOLLOWS = 0.6;
/** Seconds until the sign for the fan comes, by stage. */
const SIGN = [0.8, 5, 6];
/** Third round: after so many seconds without a kick the board flies to the other side. */
const HOP = 9;
/** Kicks that each fan is away from the right notch when a round begins. */
const OFF: [number, number][] = [[2, 0], [1, 2], [3, 0]];
const LONGER = 3;
const LESSON = 14;
/** Whoever only hammers the button: he hears that fan rattle, and flies over the wind. */
const LOUD = 6;

const boss = (w: World) => w.state.boss!;
const HUB = FANS[0].pos;
const turn = (b: Boss) => clamp(CREASES - b.x.left, 0, 2);
const FREE = new Set(["climb", "circle", "aim", "swoop", "loopy"]);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function face(b: Boss, x: number, z: number, rate = 8): void {
  if (hyp(x, z) > 1e-4) b.heading = turnTo(b.heading, headingOf(x, z), rate * STEP);
}
function look(b: Boss, x: number, z: number, rate = 8): void {
  b.x.tx = x;
  b.x.tz = z;
  face(b, x - b.pos[0], z - b.pos[2], rate);
}
const from = (b: Boss) => {
  b.x.fx = b.pos[0];
  b.x.fy = b.pos[1];
  b.x.fz = b.pos[2];
};
/** He always flies to the right around the fan, as its arms turn. */
const onLoop = (phi: number, k: 0 | 2) => HUB[k] + (k ? -Math.cos(phi) : Math.sin(phi)) * LOOP.r;
const smooth = (k: number) => k * k * (3 - 2 * k);

function climb(w: World, b: Boss, loud = true): void {
  from(b);
  // To the point of the circle that lies before him, not behind.
  b.x.phi = headingOf(b.pos[0] - HUB[0], b.pos[2] - HUB[2]) + 0.7;
  go(b, "climb", Math.max(TIME.climb, hyp(onLoop(b.x.phi, 0) - b.pos[0], onLoop(b.x.phi, 2) - b.pos[2]) / 11));
  if (loud) tell(w, "climb");
}
function drop(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** The wind of this fan takes him. */
function carry(w: World, b: Boss, i: number): void {
  drop(w, b);
  b.x.leg = i;
  from(b);
  const l = laneOf(w, i);
  const p = FANS[i].pos;
  const far = l.end === "board" ? l.far - NOSE : l.far;
  b.x.gx = p[0] + l.dx * far;
  b.x.gz = p[2] + l.dz * far;
  if (l.end === "fan") {
    b.x.gx = MEET[0];
    b.x.gz = MEET[2];
  }
  go(b, "blown", Math.max(0.4, hyp(b.x.gx - b.x.fx, b.x.gz - b.x.fz) / GUST));
  tell(w, i ? "relay" : "blown");
}
function hit(w: World, b: Boss): void {
  b.x.left--;
  b.x.tried = 0;
  gotOn(b);
  from(b);
  if (b.x.left > 0) {
    go(b, "hit", TIME.hit);
    tell(w, "crease");
  } else {
    go(b, "crumple", TIME.crumple);
    tell(w, "bare");
  }
}
const FOLDS = [0.85, 1.2, 1.5, 1.8];

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    const p = w.spec.bossStart;
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = p[0];
    b.pos[1] = HIGH + 0.5 + (1 - smooth(Math.min(1, k * 1.6))) * 5.5;
    b.pos[2] = p[2];
    b.heading = Math.PI;
    if (w.state.brief) return;
    for (const f of FOLDS) if (b.t >= f && b.t - STEP < f) tell(w, "fold");
    if (b.t < b.dur) return;
    tell(w, "ready");
    b.x.demo = 1;
    from(b);
    go(b, "buzz", TIME.buzz);
    tell(w, "buzz");
  },
  /** Straight at the hero and over his head, and then into the wind. */
  buzz(w, b) {
    const k = Math.min(1, b.t / b.dur);
    const a = active(w).pos;
    const x = b.pos[0];
    const z = b.pos[2];
    // Forth over his head, around him, and back to the place where the wind blows: a curve through three points.
    const wind = laneOf(w, 0);
    const ex = HUB[0] + wind.dx * 3.4;
    const ez = HUB[2] + wind.dz * 3.4;
    const q = [[b.x.fx, b.x.fz], [a[0] + 1, a[2] + 1], [a[0] - 9, a[2] - 4], [ex, ez]];
    const c = [(1 - k) ** 3, 3 * k * (1 - k) ** 2, 3 * k * k * (1 - k), k ** 3];
    b.pos[0] = q.reduce((s, p, i) => s + p[0] * c[i], 0);
    b.pos[2] = q.reduce((s, p, i) => s + p[1] * c[i], 0);
    b.pos[1] = HIGH + 0.5 + Math.sin(k * Math.PI) * 1.4 - 0.5 * k;
    face(b, b.pos[0] - x, b.pos[2] - z, 30);
    if (k >= 1) carry(w, b, 0);
  },
  climb(w, b) {
    const k = Math.min(1, b.t / b.dur);
    const e = smooth(k);
    const x = b.pos[0];
    const z = b.pos[2];
    b.x.phi += (FLIES[turn(b)] / LOOP.r) * STEP * k;
    b.pos[0] = b.x.fx + (onLoop(b.x.phi, 0) - b.x.fx) * e;
    b.pos[2] = b.x.fz + (onLoop(b.x.phi, 2) - b.x.fz) * e;
    b.pos[1] = b.x.fy + (HIGH - b.x.fy) * e + Math.sin(k * Math.PI) * 0.7;
    if (k > 0.1) face(b, b.pos[0] - x, b.pos[2] - z, 12);
    if (k < 1) return;
    go(b, "circle");
  },
  circle(w, b) {
    b.x.phi += (FLIES[turn(b)] / LOOP.r) * STEP;
    b.pos[0] = onLoop(b.x.phi, 0);
    b.pos[2] = onLoop(b.x.phi, 2);
    b.pos[1] = HIGH + 0.25 * Math.sin(b.x.phi * 2);
    b.heading = turnTo(b.heading, b.x.phi + Math.PI / 2, 14 * STEP);
    b.x.tx = active(w).pos[0];
    b.x.tz = active(w).pos[2];
    if (w.state.phase !== "boss") return;
    if (inWind(w, 0, b.pos[0], b.pos[2]) && !(hammers(b) && w.cheek.vain >= LOUD)) {
      carry(w, b, 0);
      return;
    }
    const busy = w.state.grabs === "toss" || b.x.teach || wrongFan(w) < 0;
    if (!busy) b.x.rest -= STEP;
    if (b.x.rest > 0 || waitsForHim(w, b)) return;
    const p = bossPrey(w).pos;
    const l = flatDist(p, b.pos) || 1;
    const far = clamp(l + LANE.past, LANE.least, LANE.most);
    const dur = Math.max(1.5, w.tune.bossWarn);
    b.x.m0 = warnLine(w, b.pos, b.pos[0] + ((p[0] - b.pos[0]) / l) * far, b.pos[2] + ((p[2] - b.pos[2]) / l) * far, LANE.w, dur).id;
    go(b, "aim", dur);
    tell(w, "aim");
  },
  aim(w, b) {
    const d = findWarning(w, b.x.m0);
    if (!d || d.shape.kind !== "line") {
      climb(w, b);
      return;
    }
    const to = d.shape.to;
    // The line goes along with the hero only at first. Then it stays, so that whoever leaves it is safe.
    if (d.t < FOLLOWS) {
      const p = bossPrey(w).pos;
      const h = turnTo(headingOf(to[0] - b.pos[0], to[2] - b.pos[2]), headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 3 * STEP);
      const dx = Math.sin(h);
      const dz = -Math.cos(h);
      const l = Math.max(5, cast(w.ground, b.pos[0], b.pos[2], dx, dz, clamp(flatDist(p, b.pos) + LANE.past, LANE.least, LANE.most), 0.5, "toss"));
      to[0] = b.pos[0] + dx * l;
      to[2] = b.pos[2] + dz * l;
    }
    look(b, to[0], to[2], 10);
    b.pos[1] += (HIGH + 1.1 - b.pos[1]) * Math.min(1, STEP * 5);
    if (b.t < b.dur) return;
    from(b);
    b.x.gx = to[0];
    b.x.gz = to[2];
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "swoop");
    drop(w, b);
    go(b, "swoop", Math.max(0.5, hyp(to[0] - b.pos[0], to[2] - b.pos[2]) / DIVE));
    tell(w, "swoop");
  },
  swoop(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fx + (b.x.gx - b.x.fx) * k;
    b.pos[2] = b.x.fz + (b.x.gz - b.x.fz) * k;
    b.pos[1] = b.x.fy + (1 - b.x.fy) * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.8) ** 0.8 + (k > 0.8 ? (k - 0.8) * 4 : 0);
    face(b, b.x.gx - b.x.fx, b.x.gz - b.x.fz, 20);
    if (k < 1) return;
    b.x.rest = REST[turn(b)] + w.tune.ease * 2;
    tell(w, "over");
    climb(w, b);
  },
  blown(w, b) {
    const k = Math.min(1, b.t / b.dur);
    // First he is turned around, then it drags him along faster and faster.
    const e = k * k * (1.6 - 0.6 * k);
    b.pos[0] = b.x.fx + (b.x.gx - b.x.fx) * e;
    b.pos[2] = b.x.fz + (b.x.gz - b.x.fz) * e;
    b.pos[1] = b.x.fy + (HIGH - b.x.fy) * e;
    face(b, b.x.gx - b.x.fx, b.x.gz - b.x.fz, 14);
    if (k < 1) return;
    const l = laneOf(w, b.x.leg);
    const still = b.x.demo || blows(w, b.x.leg);
    if (still && l.end === "board" && (b.x.demo || boardThere(w))) {
      const o = BOARDS[skyOf(w).board];
      b.heading = o.heading + Math.PI;
      b.pos[0] = o.pos[0] + Math.sin(o.heading) * NOSE;
      b.pos[2] = o.pos[2] - Math.cos(o.heading) * NOSE;
      b.x.waits = 0;
      go(b, "stuck", b.x.demo ? TIME.demoStuck : TIME.stuck + (b.x.shows ? LONGER : 0) + w.tune.dizzyMore);
      tell(w, "stuck");
      return;
    }
    if (b.x.leg === 0 && l.end === "fan" && blows(w, 1)) {
      carry(w, b, 1);
      return;
    }
    b.x.tried++;
    go(b, "loopy", TIME.loopy);
    tell(w, "loopy");
  },
  loopy(w, b) {
    lookAt(w, b, 6);
    b.pos[1] = HIGH + Math.sin((b.t / b.dur) * Math.PI) * 1.8;
    if (b.t >= b.dur) climb(w, b);
  },
  stuck(w, b) {
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur) return;
    if (!b.x.demo) b.x.tried++;
    go(b, "pop", b.x.demo ? 9 : TIME.pop);
    tell(w, "pop");
  },
  pop(w, b) {
    b.pos[1] = HIGH + Math.min(0.6, b.t) * 0.8;
    lookAt(w, b, 5);
    if (b.t < b.dur) return;
    b.x.rest = REST[turn(b)];
    climb(w, b);
  },
  hit(w, b) {
    // Out of the board and up into the middle, as a sheet that sails in the air.
    const k = smooth(Math.min(1, b.t / (b.dur * 0.6)));
    b.pos[0] = b.x.fx + (HUB[0] - b.x.fx) * 0.55 * k;
    b.pos[2] = b.x.fz + (HUB[2] - b.x.fz) * 0.55 * k;
    b.pos[1] = b.x.fy + 1.6 * Math.sin(Math.min(1, b.t / b.dur) * Math.PI);
    if (b.t >= b.dur * 0.5) b.x.form = turn(b);
    if (b.t >= b.dur * 0.5 && b.t - STEP < b.dur * 0.5) tell(w, "refold");
    lookAt(w, b, 6);
    if (b.t < b.dur) return;
    b.stage = turn(b) + 1;
    begin(w, b);
  },
  crumple(w, b) {
    const k = Math.min(1, b.t / b.dur);
    const h = BOARDS[skyOf(w).board].heading;
    b.pos[0] = b.x.fx + Math.sin(h) * 1.4 * k;
    b.pos[2] = b.x.fz - Math.cos(h) * 1.4 * k;
    b.pos[1] = b.x.fy * (1 - k * k);
    if (b.t - STEP < 0.4 && b.t >= 0.4) tell(w, "crumple");
    if (b.t > 0.4) lookAt(w, b, 8);
    if (k < 1) return;
    b.pos[1] = 0;
    go(b, "dizzy", 7 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    if (b.t < 1) lookAt(w, b, 3);
    if (b.x.wakes) stagger(w, b, 1.6, 1);
    if (b.t < b.dur) return;
    b.x.wakes++;
    b.x.left = 1;
    from(b);
    go(b, "hit", TIME.hit);
    tell(w, "wake");
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
const lookAt = (w: World, b: Boss, rate: number) => look(b, active(w).pos[0], active(w).pos[2], rate);

/** A round begins: the board, the fans, and he on his circle. */
function begin(w: World, b: Boss, loud = true): void {
  const n = turn(b);
  b.x.form = n;
  b.x.try = b.x.tried = 0;
  b.x.hop = HOP;
  b.x.rest = REST[n] + 0.3 + w.tune.ease * 2;
  hang(w, b, n === 1 ? 2 : n === 2 ? 1 : 0, OFF[n]);
  climb(w, b, loud);
  // The first time from the same place, with and without the show.
  if (!loud) b.x.phi = headingOf(BOARDS[0].pos[0] - HUB[0], BOARDS[0].pos[2] - HUB[2]) + 0.7;
}
function hang(w: World, b: Boss, board: number, off: [number, number]): void {
  setSky(w, board, board === 2, off);
  b.x.board = board;
}
/** Third round. The board waits while somebody turns the fan, and stays when it is right. */
function hop(w: World, b: Boss): void {
  if (turn(b) !== 2 || !FREE.has(b.act) || b.x.teach || wrongFan(w) < 0 || !boardThere(w)) return;
  const p = w.state.props[0];
  if (p.left < 1) b.x.hop = Math.max(b.x.hop, 4.5);
  b.x.hop -= STEP;
  if (b.x.hop > 0) return;
  b.x.hop = HOP;
  // Never to the side to which the wind blows already.
  const other = b.x.board ? 0 : 1;
  const stays = skyOf(w).notch[0];
  if ((((stays - BOARDS[other].want[0]) % 4) + 4) % 4 === 0) return;
  hang(w, b, other, [(((BOARDS[other].want[0] - stays) % 4) + 4) % 4, 0]);
  tell(w, "hop", BOARDS[other].pos);
}
/** The partner turns the next wrong fan, one click after the other. The kick into the board is for the player. */
function lesson(w: World, b: Boss): void {
  if (!b.x.teach) {
    if (!FREE.has(b.act) || wrongFan(w) < 0 || !wantsLesson(w, b)) return;
    beginLesson(b);
    b.x.lesson = 0;
    b.x.clicks = 0.9;
    tell(w, "teach");
    return;
  }
  b.x.lesson += STEP;
  const u = teacherOf(w);
  const i = wrongFan(w);
  if (!u || i < 0 || b.x.lesson > LESSON) {
    b.x.teach = 0;
    return;
  }
  if (flatDist(u.pos, FANS[i].pos) > 3.2) return;
  b.x.clicks -= STEP;
  if (b.x.clicks > 0) return;
  b.x.clicks = 0.9;
  turnFan(w, i);
}

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, 1.1);
const second = makeBulk(0, 0.8);
const solid: Bulk[] = [];
const shown: V3[] = [];

export const glider: BossRules = {
  progress: ["aimed", "stuck", "crease", "bare"],
  intro: TIME.enter + TIME.buzz + 0.45 + TIME.demoStuck + TIME.demoPop,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    // In the show the fan stands right already, so that the wind takes him to the board at the left: at the right the buttons would hide it.
    setSky(w, 0, false, [0, 0], true);
    const left = CREASES + 1 - stage;
    return {
      id: "glider", pos: [p[0], HIGH + 6, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: w.state.brief ? TIME.brief : TIME.enter, size: 1, solid: 0,
      x: {
        left, form: stage - 1, phi: 0, leg: 0, board: 0, demo: 0, m0: 0, tx: a.pos[0], tz: a.pos[2], roll: 0, fx: 0, fy: 0, fz: 0, gx: 0, gz: 0, seen: 0, waits: 0, wakes: 0, try: 0, tried: 0, rest: REST[0], hop: HOP, lesson: 0, clicks: 0, ...aidX(),
      },
      parts: FANS.map((f, i) => ({ id: `fan-${i}`, pos: at(f.pos), heading: 0, act: "", t: 0, dur: 0 })),
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    begin(w, b, false);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepSky(w);
    if (w.state.phase === "boss" && FREE.has(b.act)) b.x.try += STEP;
    if (b.x.roll > 0) b.x.roll = Math.max(0, b.x.roll - STEP / 0.7);
    if (b.act === "enter" && !w.state.brief && b.t - STEP < 0.1 && b.t >= 0.1) tell(w, "sheet");
    stepAid(w, b);
    lesson(w, b);
    hop(w, b);
    ACTS[b.act](w, b);
    b.solid = b.act === "stuck" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.demo || w.state.phase !== "boss") return some;
    if (b.act === "stuck") {
      bodySpot.x = b.pos[0];
      bodySpot.z = b.pos[2];
      bodySpot.r = R;
      some.push(bodySpot);
    } else if (FREE.has(b.act)) fanSpots(w, some);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (b.act === "stuck" || b.act === "dizzy") {
      body.x = b.pos[0];
      body.z = b.pos[2];
      solid.push(body);
    }
    if (fanThere(w, 1)) {
      second.x = FANS[1].pos[0];
      second.z = FANS[1].pos[2];
      solid.push(second);
    }
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.demo) return null;
    if (b.act === "stuck" && b.x.seen !== w.kick.id && distToLine(b.pos[0], b.pos[2], x, z, tx, tz) < R + BALL.r) {
      b.x.seen = w.kick.id;
      say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
      hit(w, b);
      return "hit";
    }
    if (FREE.has(b.act) && b.x.seen !== w.kick.id && distToLine(b.pos[0], b.pos[2], x, z, tx, tz) < 1.1) {
      // He rolls over it and laughs.
      b.x.seen = w.kick.id;
      b.x.roll = 1;
      tell(w, "dodge");
    }
    return FREE.has(b.act) ? ballAtFan(w, x, z, tx, tz) : null;
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.x.demo) return false;
    if (b.act === "stuck" && hyp(b.pos[0] - x, b.pos[2] - z) < r + R) {
      say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
      hit(w, b);
      return true;
    }
    return FREE.has(b.act) && bombAtFan(w, x, z, r);
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : FANS[-2 - id].pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (["stuck", "hit", "crumple"].includes(b.act)) shown.push(b.pos);
    else for (let i = 0; i < FANS.length; i++) if (skyOf(w).fan[i]) shown.push(FANS[i].pos);
    shown.push(BOARDS[skyOf(w).board].pos);
    return shown;
  },
  /** In a lesson the partner flies to the fan. */
  across(w) {
    const i = boss(w).x.teach ? wrongFan(w) : -1;
    if (i < 0) return null;
    const p = FANS[i].pos;
    return [p[0] - 1.6, 0, p[2] + 1.7];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    boss(w).pos[1] = 0;
    go(boss(w), "dizzy", 2.4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "stuck") return b.x.demo ? null : { hint: "kick", at: b.pos, first: true };
    if (!FREE.has(b.act) || b.x.demo) return null;
    const i = wrongFan(w);
    // The fan is right: now he only has to come by.
    if (i < 0) return turn(b) === 0 || b.x.shows ? { hint: "wind", at: BOARDS[b.x.board].pos } : null;
    if (b.x.try < SIGN[turn(b)] && !(b.x.tried > 1 && b.x.try > 2) && !b.x.teach && !b.x.shows) return null;
    return { hint: "fan", at: FANS[i].pos };
  },
};
