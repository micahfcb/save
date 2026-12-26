/**
 * Robo Spider: a wind-up toy, large and black, on rubber feet. Thrilling for two seconds, and then silly.
 * His remote control lies on the rug. Whoever stands on one of its arrows drives him that way (remote.ts), whether he likes it or not. Driven against a leg of the bed he falls
 * on his back and turns there on his own key like a top. Then a kick at his belly lets a spring jump out. He has four.
 *
 * SIZE. About 4.4 m wide and 2.6 m high at size 1, `pos` is his middle on the ground. SMALL while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.6    he comes down on a thread out of the dark, his eyes glow (after a loss only this, 1.4)
 *   glare 0.7    he stares
 *   hiccup 0.9   his key squeaks, the eyes pop out, all legs slide apart
 *   SHOW with `x.demo` 1: `drive` into the leg (the partner stands on the arrow), `flip`, `back` 0.8, `roll` 0.5
 *   still        at his place. He winks at the hero, takes small steps to the side
 *   crouch       he winds himself up, the ring on the floor shows where he will land. An arrow under a foot stops it
 *   pounce 0.55  through the air, lands as the warning ends
 *   thud 0.9     he has landed there and looks what is under him. Then `hop`
 *   hop 0.8      a rubber band pulls him back to his place
 *   drive        the hero stands on an arrow: he runs that way, `x.way` 0 up 1 down 2 left 3 right, `x.push` 1 when something is in his way and he runs on the spot
 *   puzzled 2.8  nobody stands on an arrow now: he looks for whoever that was. So there is time to go to another arrow
 *   flip 0.6 -> back 6.5    on his back. KICK HERE. A bomb counts too
 *   roll 0.7     nobody kicked: he is on his feet again
 *   spring 1.3   a kick has let a spring out. `x.left` counts without it already
 *   unwind 1.1   no spring is left: he runs down
 *   dizzy        he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he winds himself up a little, one spring is in again
 *
 * SPRINGS. By `x.left`: 4. any of the two legs of the bed. 3. walls of socks to both sides of him, so first out from behind them, then to the side. 2. one side is shut, and a crook runs off with the arrow
 * for the other side: whoever makes the crook dizzy has it back. 1. he is wound up too far and runs twice as fast, and there are socks on both sides again, more of them on one.
 * STAGES. 1: the first spring. 2: the second one. 3: the third and the fourth.
 *
 * PARTS: [0] id "pad", the stolen arrow: act "none", carried (pos is the crook), fly 0.9 (back to its place). heading 0 to 3: which one, as x.way.
 *
 * X: left (springs, 4 to 0), way, push, demo, tx, tz (where he looks), m0 (id of his warning), leg (-1, 1: where he lies), hx, hz (his place), thief (id, or 0), shut (-1, 1: the side with both walls for the last two springs)
 *    own memory: fx, fz, gx, gz (a jump: from, to), seen (last kick), waits, wakes, try (seconds of this try), plot (1: an arrow will be stolen in a moment), calls (the arrow of the sign), tried (tries in vain), rest, and vain, mash, shows, due, teach (aid.ts)
 *
 * EVENTS { type: "boss", what }
 *   rise, land, hiccup, step (an arrow takes him over), bump (he runs against something that does not help), bonk (the leg), flip, spring, unwind, full (he can be lifted), crouch, pounce, thud, hop, roll, pat (a kick in vain),
 *   steal, back (the arrow is home again), teach, wake, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { FIELD, LEG, REMOTE, SOCKS, WAYS, type Way } from "../../worlds/bedroom.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, waitsForHim, wantsLesson, teacherOf } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { flip } from "../props.ts";
import { newPads, padOf, press, wayAt } from "../remote.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, addUnit, at, isAwake, partnerOf, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

export const SMALL = 0.42;
const R = 1.4;
const TIME = { drop: 1.6, brief: 1.4, glare: 0.7, hiccup: 0.9, demo: 1.2, demoBack: 0.8, demoRoll: 0.4, pounce: 0.55, thud: 0.9, hop: 0.8, puzzled: 2.8, flip: 0.6, back: 6.5, roll: 0.7, spring: 1.3, unwind: 1.1, fly: 0.9 };
const LIST: Way[] = ["up", "down", "left", "right"];
/** Meters in a second, by spring. In the show faster, because it is short. */
const RUN = [5.2, 5.6, 6, 10.5];
const DEMO_RUN = 9;
/** He is drawn a little to the leg: from so far beside its middle he still runs against it. */
const LEGS = { near: 3.4, pull: 3.5, touch: LEG.r + R + 0.05 };
const HOME = [{ x: 0, z: -5 }, { x: 0, z: -8.6 }, { x: 0, z: -4.6 }, { x: 0, z: -9.4 }];
const RING = 2.6;
/** Seconds until his first jump in a stage, and after each one. */
const REST = { first: 7, more: 1.4 };
/** The sign for the arrow comes after so many seconds of a try, by spring. For the first one at once. */
const SIGN = [0, 9, 9, 7];
const LONGER = 3;
/** So long the ring of a jump goes along with the hero. */
const FOLLOWS = 0.45;
/** So long after he has gone to his place the crook takes the arrow. */
const PLOT = 0.5;
const LESSON = 14;

const boss = (w: World) => w.state.boss!;
const DRIVEN = new Set(["still", "crouch", "drive", "puzzled"]);
const OPEN = new Set(["flip", "back"]);
const STANDS = new Set([...DRIVEN, "glare", "hiccup", "thud", "roll", "spring", "unwind", "flip", "back"]);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
/** The first spring is 0. */
const turn = (b: Boss) => clamp(4 - b.x.left, 0, 3);
const speedOf = (b: Boss) => (b.x.demo ? DEMO_RUN : RUN[turn(b)]);
function lookAtHero(w: World, b: Boss, rate = 6): void {
  const p = active(w).pos;
  b.x.tx = p[0];
  b.x.tz = p[2];
  if (hyp(p[0] - b.pos[0], p[2] - b.pos[2]) > 0.5) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), rate * STEP);
}

/** In the show he stares out of the picture, a little to the hero. */
function stare(w: World, b: Boss): void {
  b.x.tx = active(w).pos[0] * 0.3;
  b.x.tz = Math.max(active(w).pos[2], 12);
  b.heading = turnTo(b.heading, headingOf(b.x.tx - b.pos[0], b.x.tz - b.pos[2]), 6 * STEP);
}

// --- The walls of socks, and which way leads to a leg

const wall = (w: World, id: string) => w.spec.props.findIndex((p) => p.id === id);
function socks(w: World, id: string, there: boolean): void {
  const i = wall(w, id);
  if (w.turnedOn[i] !== there) flip(w, i);
}
function walls(w: World, b: Boss): void {
  const n = turn(b);
  const shut = n > 1 ? b.x.shut : 0;
  const both = n === 1 || n === 3;
  socks(w, "socks-l", both || shut < 0);
  socks(w, "socks-r", both || shut > 0);
  socks(w, "socks-l2", shut < 0);
  socks(w, "socks-r2", shut > 0);
}
/** Is there nothing between him and the leg on this side, when he runs along this line? */
function open(w: World, x: number, z: number, side: number): boolean {
  if (Math.abs(z - LEG.z) > LEGS.near) return false;
  for (const [id, row] of [["socks-", SOCKS.back], ["socks-", SOCKS.front]] as const) {
    if (!w.turnedOn[wall(w, `${id}${side < 0 ? "l" : "r"}${row === SOCKS.front ? "2" : ""}`)]) continue;
    if (Math.abs(z - row.z) < row.long / 2 + R && x * side < SOCKS.x) return false;
  }
  return true;
}
const sideWay = (side: number): Way => (side < 0 ? "left" : "right");
/** The arrow that gets him on, or null. `keep`: the one of the sign so far. */
export function nextWay(w: World, b: Boss): Way | null {
  let best = Infinity;
  let found: Way | null = null;
  const offer = (way: Way, cost: number) => {
    if (LIST.indexOf(way) === b.x.calls) cost -= 3;
    if (cost >= best) return;
    best = cost;
    found = way;
  };
  for (const side of [-1, 1]) {
    const across = Math.abs(side * LEG.x - b.pos[0]);
    if (open(w, b.pos[0], b.pos[2], side)) {
      offer(sideWay(side), across);
      continue;
    }
    for (let d = 0.25; d < 10; d += 0.25) {
      const down = b.pos[2] + d <= FIELD.front && open(w, b.pos[0], b.pos[2] + d, side);
      const up = b.pos[2] - d >= FIELD.back && open(w, b.pos[0], b.pos[2] - d, side);
      if (!down && !up) continue;
      offer(down ? "down" : "up", across + d + 4);
      break;
    }
  }
  return found;
}

// --- Driving

/** Which arrow is down: that of the lesson or the show, or the one under the hero. */
function finger(w: World, b: Boss): Way | null {
  if (b.x.demo) return b.act === "drive" ? sideWay(b.x.leg) : null;
  const a = active(w);
  if (b.x.teach) {
    const u = partnerOf(w);
    return (u && wayAt(w, u.pos)) ?? wayAt(w, a.pos);
  }
  return a.act === "squashed" ? null : wayAt(w, a.pos);
}
function drive(w: World, b: Boss, way: Way): void {
  const d = WAYS[way];
  const speed = speedOf(b) * Math.min(1, 0.35 + b.t * 2.2);
  const x = b.pos[0];
  const z = b.pos[2];
  const side = d.x;
  b.heading = turnTo(b.heading, headingOf(d.x, d.z), 9 * STEP);
  b.x.tx = x + d.x * 6;
  b.x.tz = z + d.z * 6;
  if (side && open(w, x, z, side)) {
    b.pos[2] += clamp(LEG.z - z, -LEGS.pull * STEP, LEGS.pull * STEP) * (speed / RUN[0]);
    if (hyp(side * LEG.x - x, LEG.z - b.pos[2]) <= LEGS.touch + speed * STEP) {
      bonk(w, b, side);
      return;
    }
  }
  b.pos[0] = clamp(x + d.x * speed * STEP, -FIELD.x, FIELD.x);
  b.pos[2] = clamp(b.pos[2] + d.z * speed * STEP, FIELD.back, FIELD.front);
  pushOut(w.ground, b.pos, R);
  b.pos[2] = clamp(b.pos[2], FIELD.back, FIELD.front);
  const gone = (b.pos[0] - x) * d.x + (b.pos[2] - z) * d.z;
  const stuck = gone < speed * STEP * 0.3 ? 1 : 0;
  if (stuck && !b.x.push) tell(w, "bump");
  b.x.push = stuck;
}
function bonk(w: World, b: Boss, side: number): void {
  b.x.leg = side;
  b.x.push = 0;
  b.pos[0] = side * (LEG.x - LEGS.touch - 0.35);
  // He falls with his head to the leg.
  b.heading = headingOf(side, 0);
  go(b, "flip", TIME.flip);
  tell(w, "bonk");
  if (!b.x.demo) b.x.rest = REST.first;
}
function takeOver(w: World, b: Boss): boolean {
  const way = finger(w, b);
  press(w, way);
  if (!way || !DRIVEN.has(b.act)) return false;
  const i = LIST.indexOf(way);
  if (b.act !== "drive" || b.x.way !== i) {
    drop(w, b);
    if (b.act !== "drive") tell(w, "step");
    b.x.push = 0;
    b.x.way = i;
    go(b, "drive");
  }
  drive(w, b, way);
  return true;
}
function drop(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- The thief

/** He takes the only arrow that would help now. */
function steal(w: World, b: Boss): void {
  const way = sideWay(-b.x.shut);
  const i = padOf(w, way);
  const pos = w.spec.props[i].pos;
  const u = addUnit(w, "crook", "sneak", pos[0], 0, pos[2]);
  const a = active(w);
  u.heading = headingOf(a.pos[0] - pos[0], a.pos[2] - pos[2]);
  w.state.left++;
  w.state.props[i].left = 0;
  b.x.thief = u.id;
  const p = b.parts![0];
  p.heading = LIST.indexOf(way);
  go(p, "carried");
  p.pos = at(pos);
  tell(w, "steal", pos);
}
const thief = (w: World, b: Boss) => (b.x.thief ? w.byId.get(b.x.thief) : undefined);
function stepPad(w: World, b: Boss): void {
  const p = b.parts![0];
  p.t += STEP;
  if (p.act === "carried") {
    const u = thief(w, b);
    if (u) {
      p.pos[0] = u.pos[0];
      p.pos[2] = u.pos[2];
    }
    // After a long time in vain he stumbles over it.
    const drops = !u || !isAwake(u) || (w.tune.aid > 0 && b.x.vain >= b.x.due && !hammers(b));
    if (!drops) return;
    b.x.thief = 0;
    b.x.gx = p.pos[0];
    b.x.gz = p.pos[2];
    go(p, "fly", TIME.fly);
  } else if (p.act === "fly") {
    const i = padOf(w, LIST[p.heading]);
    const to = w.spec.props[i].pos;
    const k = Math.min(1, p.t / p.dur);
    p.pos[0] = b.x.gx + (to[0] - b.x.gx) * k;
    p.pos[1] = 3 * Math.sin(Math.PI * k);
    p.pos[2] = b.x.gz + (to[2] - b.x.gz) * k;
    if (k < 1) return;
    w.state.props[i].left = 1;
    go(p, "none");
    tell(w, "back", to);
    b.x.try = 0;
  }
}

// --- What he does

function home(b: Boss): void {
  const h = HOME[turn(b)];
  b.x.hx = h.x;
  b.x.hz = h.z;
  b.x.fx = b.pos[0];
  b.x.fz = b.pos[2];
  go(b, "hop", TIME.hop);
}
/** One more try in vain. */
function failed(b: Boss): void {
  b.x.tried++;
}
function hit(w: World, b: Boss): void {
  b.x.left--;
  b.x.tried = b.x.waits = 0;
  gotOn(b);
  go(b, "spring", TIME.spring);
  tell(w, "spring");
}
const flyTo = (b: Boss, x: number, z: number, high: number) => {
  const k = Math.min(1, b.t / b.dur);
  b.pos[0] = b.x.fx + (x - b.x.fx) * k;
  b.pos[1] = high * 4 * k * (1 - k);
  b.pos[2] = b.x.fz + (z - b.x.fz) * k;
};
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    stare(w, b);
    if (b.t < b.dur || w.state.brief) return;
    go(b, "glare", TIME.glare);
    tell(w, "land");
  },
  glare(w, b) {
    stare(w, b);
    if (b.t < b.dur) return;
    go(b, "hiccup", TIME.hiccup);
    tell(w, "hiccup");
  },
  hiccup(w, b) {
    if (b.t < b.dur) return;
    b.x.demo = 1;
    b.x.way = LIST.indexOf(sideWay(b.x.leg));
    go(b, "drive");
    tell(w, "step");
  },
  still(w, b) {
    lookAtHero(w, b);
    if (w.state.phase !== "boss") return;
    // Small steps to and fro, so that he never stands like a picture.
    const x = b.x.hx + Math.sin(b.x.age * 0.7) * 1.1;
    b.pos[0] += clamp(x - b.pos[0], -1.2 * STEP, 1.2 * STEP);
    b.x.rest -= STEP;
    if (b.x.rest > 0 || waitsForHim(w, b) || w.state.grabs === "toss") return;
    const p = bossPrey(w);
    b.x.m0 = warnRing(w, p.pos[0], p.pos[2], RING, Math.max(1.5, w.tune.bossWarn)).id;
    go(b, "crouch", Math.max(1.5, w.tune.bossWarn) - TIME.pounce);
    tell(w, "crouch");
  },
  crouch(w, b) {
    const d = findWarning(w, b.x.m0);
    if (!d) {
      go(b, "still");
      return;
    }
    // The ring goes along with the hero only at first. Then it stays, so that whoever leaves it is safe.
    if (d.t < FOLLOWS) {
      const p = bossPrey(w).pos;
      d.pos[0] += (p[0] - d.pos[0]) * Math.min(1, STEP * 5);
      d.pos[2] += (p[2] - d.pos[2]) * Math.min(1, STEP * 5);
    }
    b.x.tx = d.pos[0];
    b.x.tz = d.pos[2];
    b.heading = turnTo(b.heading, headingOf(d.pos[0] - b.pos[0], d.pos[2] - b.pos[2]), 6 * STEP);
    if (b.t < b.dur) return;
    b.x.fx = b.pos[0];
    b.x.fz = b.pos[2];
    b.x.gx = d.pos[0];
    b.x.gz = d.pos[2];
    go(b, "pounce", TIME.pounce);
    tell(w, "pounce");
  },
  pounce(w, b) {
    flyTo(b, b.x.gx, b.x.gz, 3.4);
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    const d = findWarning(w, b.x.m0);
    if (d) for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "pounce");
    drop(w, b);
    go(b, "thud", TIME.thud);
    tell(w, "thud");
  },
  thud(w, b) {
    if (b.t < b.dur) return;
    home(b);
    tell(w, "hop");
  },
  hop(w, b) {
    flyTo(b, b.x.hx, b.x.hz, 2.2);
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    b.x.rest = Math.max(b.x.rest, w.tune.bossRest + REST.more);
    go(b, "still");
  },
  drive(w, b) {
    // Nobody is on an arrow now.
    b.x.push = 0;
    go(b, "puzzled", TIME.puzzled);
    lookAtHero(w, b);
  },
  puzzled(w, b) {
    lookAtHero(w, b, 3);
    if (b.t < b.dur || waitsForHim(w, b)) return;
    home(b);
    tell(w, "hop");
  },
  flip(w, b) {
    if (b.t < b.dur) return;
    b.x.waits = 0;
    go(b, "back", b.x.demo ? TIME.demoBack : TIME.back + (b.x.shows ? LONGER : 0) + w.tune.dizzyMore);
    tell(w, "flip");
  },
  back(w, b) {
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur) return;
    if (!b.x.demo) failed(b);
    go(b, "roll", b.x.demo ? TIME.demoRoll : TIME.roll);
    tell(w, "roll");
  },
  roll(w, b) {
    if (b.t < b.dur) return;
    if (b.x.demo) {
      b.t = b.dur;
      return;
    }
    b.x.try = 0;
    home(b);
  },
  spring(w, b) {
    if (b.t < b.dur) return;
    if (b.x.left <= 0) {
      go(b, "unwind", TIME.unwind);
      tell(w, "unwind");
      return;
    }
    b.stage = Math.min(3, turn(b) + 1);
    begin(w, b);
  },
  unwind(w, b) {
    // His silly face to the hero.
    lookAtHero(w, b, 3);
    if (b.t < b.dur) return;
    go(b, "dizzy", 7 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    if (b.t < 1) lookAtHero(w, b, 3);
    if (b.x.wakes) stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    b.x.wakes++;
    b.x.left = 1;
    b.x.try = 0;
    tell(w, "wake");
    home(b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** The next stage: he goes to his place, and what is new comes. */
function begin(w: World, b: Boss): void {
  b.x.try = 0;
  b.x.calls = -1;
  b.x.rest = REST.first;
  if (turn(b) > 1) b.x.shut = b.x.shut ? -b.x.shut : w.rnd() < 0.5 ? -1 : 1;
  home(b);
  walls(w, b);
  b.x.plot = turn(b) === 2 ? 1 : 0;
}
/** The partner stands on the arrow that he needs, until he lies there. The kick is for the player. */
function lesson(w: World, b: Boss): void {
  if (!b.x.teach) {
    if (b.act !== "still" && b.act !== "puzzled") return;
    if (b.parts![0].act !== "none" || !wantsLesson(w, b)) return;
    beginLesson(b);
    b.x.lesson = 0;
    tell(w, "teach");
    return;
  }
  b.x.lesson += STEP;
  if (OPEN.has(b.act) || b.x.lesson > LESSON || !teacherOf(w)) b.x.teach = 0;
}

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = [];

export const spider: BossRules = {
  progress: ["bonk", "spring", "back"],
  intro: TIME.drop + TIME.glare + TIME.hiccup + TIME.demo + TIME.flip + TIME.demoBack + 0.2,
  create(w, stage) {
    newPads(w);
    const p = w.spec.bossStart;
    const a = active(w);
    const u = partnerOf(w);
    return {
      id: "spider", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: w.state.brief ? TIME.brief : TIME.drop, size: 1, solid: 0,
      parts: [{ id: "pad", pos: [0, 0, 0], heading: 0, act: "none", t: 0, dur: 0 }],
      x: {
        left: 5 - stage, way: 0, push: 0, demo: 0, tx: a.pos[0], tz: a.pos[2], m0: 0, leg: u && u.pos[0] < 0 ? -1 : 1, hx: p[0], hz: p[2], thief: 0, shut: 0, fx: 0, fz: 0, gx: 0, gz: 0, seen: 0, waits: 0, wakes: 0, try: 0,
        calls: -1, tried: 0, rest: REST.first, age: 0, lesson: 0, plot: 0, ...aidX(),
      },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    press(w, null);
    begin(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.x.age += STEP;
    if (w.state.phase === "boss") b.x.try += STEP;
    stepAid(w, b);
    lesson(w, b);
    if (b.x.plot && b.x.try > PLOT) {
      b.x.plot = 0;
      steal(w, b);
    }
    stepPad(w, b);
    if (w.state.phase === "won" || w.state.phase === "lost") press(w, null);
    else if (takeOver(w, b)) {
      b.solid = 0;
      return;
    }
    ACTS[b.act](w, b);
    b.solid = OPEN.has(b.act) || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.demo || !STANDS.has(b.act) || b.act === "spring" || b.act === "unwind") return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    bodySpot.vx = b.act === "drive" ? b.vel[0] : 0;
    bodySpot.vz = b.act === "drive" ? b.vel[2] : 0;
    bodySpot.sure = OPEN.has(b.act);
    some.push(bodySpot);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!STANDS.has(b.act)) return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (!STANDS.has(b.act) || b.act === "spring" || b.act === "unwind" || b.x.demo || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (OPEN.has(b.act)) {
      say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
      hit(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (!OPEN.has(b.act) || b.x.demo || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
    hit(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    // The friends keep off the remote control, and off the line of sight to him.
    if (STANDS.has(b.act)) shown.push(b.pos);
    if (!b.x.demo) shown.push([REMOTE.x, 0, REMOTE.z]);
    return shown;
  },
  /** The partner stands on the arrow herself: in the show, and in a lesson. */
  across(w) {
    const b = boss(w);
    const way = b.x.teach ? nextWay(w, b) : w.state.phase === "bossIntro" && !w.state.brief ? sideWay(b.x.leg) : null;
    return way && w.spec.props[padOf(w, way)].pos;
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
    if (OPEN.has(b.act)) return b.x.demo ? null : { hint: "kick", at: b.pos, first: true };
    const u = thief(w, b);
    if (u) return { hint: `thief-${LIST[b.parts![0].heading]}`, at: u.pos };
    if (!DRIVEN.has(b.act) || b.parts![0].act === "fly") return null;
    const way = nextWay(w, b);
    if (!way) return null;
    b.x.calls = LIST.indexOf(way);
    const his = w.spec.props[padOf(w, way)];
    // He stands on it already: now he only has to look.
    if (b.act === "drive" && b.x.way === b.x.calls) return null;
    if (b.x.try < SIGN[turn(b)] && !b.x.tried && !b.x.shows) return null;
    return { hint: `arrow-${way}`, at: his.pos };
  },
};
