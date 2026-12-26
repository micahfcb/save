/**
 * Loud Larry, a guitar on two legs with a mouth in his sound hole and piano keys for teeth. He roars into his cable, the cable goes into a big speaker, and the speaker blows everybody away.
 * A kick turns a speaker a quarter. Turned round, his own voice hits him: his strings go boing and he is dizzy. Kick him then, and he loses a piece of his costume. After three times only a small shy
 * guitar without a wig is left, with a voice like a mouse, and he can be lifted.
 *
 * SIZE. 1 on his star: 3.5 m high with his hair. 0.5 while he is dizzy at the end and carried. `pos` is his middle on the ground, pos[1] his height in a hop.
 *
 * ACTS (boss.act). `dur` is the full length, 0 open-ended.
 *   enter 1.1    he slides in on his knees, from the left to his star. After a loss only this. The SHOW then runs through breath, roar, laugh, breath, roar, blown, wake with x.show 1, and nobody can be hurt
 *   strut        on his star: he plays, wiggles and looks for applause
 *   breath 1.9+  he breathes in and gets rounder and rounder. The red strip shows where the sound comes out. Every turned speaker lets him hold his breath a little longer
 *   roar 1.2     the sound runs down the cable and through the speakers, x.leg seconds for each, and out of the first one that is turned wrong
 *   laugh 1.3    it went well: he bows
 *   blown 1.1    all were turned right: his own voice hits him. x.hits counts it
 *   dazed 6.5    KICK HERE. His strings are still trembling
 *   hurt 1.3     a piece of him comes off: x.lost 1 his sunglasses, 2 his trousers (he wears spotted shorts), 3 his wig
 *   wake 0.8     nobody kicked. The last speaker is a quarter off again
 *   aim 1.7+     he goes down on one knee and looks at the hero, a line on the ground
 *   slide 0.55   on his knees along the line. back: he walks to his star
 *   dizzy        small and shy, he can be lifted. Then carried, flying, jailed 2.4
 *
 * STAGES. The speakers of each one, and how they must stand: rocker-chain.ts. 1: one. 2: two, the sound goes from the first through the second. 3: three, and a crook turns them back.
 *
 * PARTS: "s0", "s1", "s2" in the order of the sound, unit numbers -2, -3, -4. heading: where the front points. act:
 *   off (not there), rise 0.7 (comes up out of the floor), sink 0.5, turn 0.34, wrong (a kick turns it), right (it is locked and its lamps are gold)
 *
 * X: open (how many of them, from the first on, are turned right), n (how many there are), far (how far the sound flies out of the wrong one), leg, lost, hits, show, key (the piano, see rocker-chain.ts),
 *    push (0 to 1: the crook turns a speaker), pushAt (which one, or -1), teach, aimed (1: a kick would meet a speaker).  Own memory: next, turn, crew, spare, m0, prey, dx, dz, seen, wakes, struck, step, and those of aid.ts.
 *
 * EVENTS { type: "boss", what }: rise, slide (he comes in, or slides at the hero), turn (a speaker has been kicked), right (it stands right now, `pos`), chain (all of them do), whirl, locked (a kick at a right one), strum (a kick at him), breath, hold (he holds it longer),
 *   roar, wind (the sound comes out of a speaker, `pos`), laugh, blown, dazed, hurt, wake, aim, back, up (a speaker comes up), push (the crook begins to turn one), pushed (he has), teach, full (he can be lifted), key, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { canKick } from "../ball.ts";
import { hitHero } from "../caught.ts";
import { makeDizzy } from "../crooks/state.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { cast, isFree, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { goTo } from "../steer.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, addUnit, at, flatDist, isAwake, say, setAct, units, type Body, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { BLAST, CHAINS, LARRY, SPEAKER, quarter, reachOf, spin, stepKeys, type Speaker } from "./rocker-chain.ts";

const TIME = { enter: 1.1, breath: 1.9, roar: 1.2, laugh: 1.3, blown: 1.1, dazed: 6.5, hurt: 1.3, wake: 0.8, aim: 1.7, slide: 0.55, rise: 0.7, sink: 0.5, push: 2.2 };
/** The show has to be over soon. */
const SHOW = { breath: 0.65, roar: 0.8, turn: 0.34, blown: 0.8, wake: 0.6 };
const LEG = 0.16;
const R = 1.35;
const SMALL = 0.5;
/** Whoever only hammers the button makes the speaker whirl round. */
const MASH = 4.4;
/** So long after a turn he still holds his breath, and so shortly before the roar nothing turns any more. */
const HOLD = 1.35, LAST = 0.25;
const LINE = 2.4;
/** He slides past somebody who is near, and ends just behind somebody who is far: else he would stand before the camera. `hop`: so high he jumps over a speaker. */
const SLIDE = { more: 3.2, less: 0.9, near: 12, most: 23, speed: 21, hop: 3 };

const boss = (w: World) => w.state.boss!;
export const speakers = (b: Boss) => b.parts as Speaker[];
const ON_STAR = new Set(["strut", "breath", "roar", "laugh"]);
const AWAKE = new Set([...ON_STAR, "aim", "slide", "back"]);
const GONE_AWAY = new Set(["carried", "flying", "jailed"]);
/** A speaker can be turned while he does this. */
const TURNS = new Set(["strut", "breath", "laugh", "aim", "slide", "back", "wake"]);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const mashes = (w: World, b: Boss) => w.cheek.vain >= MASH || hammers(b);

// --- The speakers

const inUse = (b: Boss) => speakers(b).slice(0, b.x.n);
const isRight = (p: Speaker) => p.q === p.place.right;
const done = (b: Boss) => b.x.open === b.x.n && inUse(b).every((p) => p.act === "right");
/** The chain of this stage comes up. */
function lay(b: Boss): void {
  const chain = CHAINS[b.stage - 1];
  b.x.n = chain.length;
  speakers(b).forEach((p, i) => {
    p.place = chain[i] ?? p.place;
    p.q = p.place.first;
    p.whirl = 0;
    p.pos[0] = p.place.x;
    p.pos[2] = p.place.z;
    p.heading = quarter(p.q);
    go(p, i < chain.length ? "rise" : "off", TIME.rise + i * 0.17);
  });
}
function stepSpeakers(w: World, b: Boss): void {
  const all = inUse(b);
  for (const p of all) {
    p.t += STEP;
    if (p.act === "turn") {
      if (spin(p, p.q, p.whirl)) {
        p.whirl = 0;
        go(p, isRight(p) ? "right" : "wrong");
        if (isRight(p)) {
          tell(w, "right", p.pos);
          if (all.every((o) => o.act === "right")) tell(w, "chain", p.pos);
        }
      }
    } else if (p.act === "rise") {
      if (p.t >= p.dur) go(p, isRight(p) ? "right" : "wrong");
    } else spin(p, p.q);
  }
  b.x.open = 0;
  while (b.x.open < b.x.n && isRight(all[b.x.open])) b.x.open++;
}
/** A kick, a bomb, the partner or the crook turns it: so many quarters. */
function turnIt(w: World, p: Speaker, quarters = 1, whirl = 0): void {
  p.q = (p.q + quarters) % 4;
  p.whirl = whirl;
  go(p, "turn", SPEAKER.turn * (1 + whirl * 0.8));
}
/** True when it counts. */
function kicked(w: World, b: Boss, i: number): boolean {
  const p = speakers(b)[i];
  if (p.act === "right") {
    tell(w, "locked", p.pos);
    return false;
  }
  if (p.act !== "wrong" || !TURNS.has(b.act) || (b.act === "breath" && b.dur - b.t < LAST)) return false;
  if (mashes(w, b)) {
    // Right round, and never to where it helps.
    turnIt(w, p, (p.q + 1) % 4 === p.place.right ? 2 : 1, 1);
    tell(w, "whirl", p.pos);
    return false;
  }
  turnIt(w, p);
  tell(w, "turn", p.pos);
  if (b.act === "breath" && b.dur - b.t < HOLD) {
    b.t = b.dur - HOLD;
    tell(w, "hold");
  }
  return true;
}

// --- The strip on the ground: where the sound comes out

function clear(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** Out of the first wrong one. It follows when it is turned, and whoever stands there then still has HOLD seconds. */
function strip(w: World, b: Boss): void {
  const p = b.x.open < b.x.n ? speakers(b)[b.x.open] : null;
  if (!p) return clear(w, b);
  const h = quarter(p.q);
  b.x.far = reachOf(w, p.pos[0], p.pos[2], h, inUse(b).filter((o) => o !== p).map((o) => o.place));
  if (b.x.show) return;
  const x = p.pos[0] + dirX(h) * b.x.far;
  const z = p.pos[2] + dirZ(h) * b.x.far;
  const old = b.x.m0 ? findWarning(w, b.x.m0) : undefined;
  if (old?.shape.kind === "line" && hyp(old.shape.to[0] - x, old.shape.to[2] - z) < 0.05) return;
  clear(w, b);
  const left = Math.max(0.1, b.dur - b.t);
  b.x.m0 = warnLine(w, [p.pos[0] + dirX(h), 0, p.pos[2] + dirZ(h)], x, z, BLAST.w, left + b.x.open * LEG + LEG).id;
}
/** The sound comes out here: whoever is in it falls over, friend and foe. */
function blast(w: World, b: Boss): void {
  const p = speakers(b)[b.x.open];
  const h = quarter(p.q);
  tell(w, "wind", p.pos);
  const m = findWarning(w, b.x.m0);
  if (m) for (const u of units(w)) if (covers(m, u.pos[0], u.pos[2])) {
    if (u.side === "hero") hitHero(w, u, "roar");
    else if (isAwake(u)) makeDizzy(w, u);
    else continue;
    u.mind.vx += dirX(h) * 12;
    u.mind.vz += dirZ(h) * 12;
  }
  clear(w, b);
}

// --- The crook who turns them back

const crewOf = (w: World, b: Boss): Body | undefined => {
  const u = w.byId.get(b.x.crew);
  return u && u.side === "crook" && isAwake(u) ? u : undefined;
};
function hire(w: World, b: Boss): void {
  b.x.spare = 0;
  const u = addUnit(w, "crook", "sneak", 9.5, 0, -2);
  pushOut(w.ground, u.pos, 0.5);
  b.x.crew = u.id;
  b.x.rest = 5;
  w.state.left++;
}
/** He runs to a speaker that is right and leans against it. mind: as in crooks/sneak.ts, so that his own brain leaves him in peace. */
function stepCrew(w: World, b: Boss): void {
  const u = crewOf(w, b);
  const was = b.x.pushAt;
  b.x.pushAt = -1;
  if (!u) {
    b.x.push = 0;
    return;
  }
  const m = u.mind;
  b.x.rest = Math.max(0, b.x.rest - STEP);
  // Never when all of them are right: then he holds his ears. And after a long time in vain he only watches.
  const lazy = b.x.rest > 0 || b.x.teach || done(b) || !TURNS.has(b.act) || b.x.vain > 80;
  const i = lazy ? -1 : was >= 0 && speakers(b)[was].act === "right" ? was : inUse(b).findIndex((p) => p.act === "right");
  const p = i >= 0 ? speakers(b)[i] : null;
  const [x, z] = p ? [p.pos[0] + (p.pos[0] < -1 ? 1.75 : -1.75), p.pos[2] - 0.5] : [6.4, -1.5];
  if (hyp(u.pos[0] - x, u.pos[2] - z) > (p ? 0.7 : 1.4)) {
    if (u.act !== "flee") setAct(u, "flee");
    m.a = m.think = 9;
    goTo(w, u, x, z, 4.4, 0.3);
    b.x.push = 0;
    return;
  }
  if (u.act !== "idle") setAct(u, "idle");
  m.b = 2;
  m.mark = 1;
  m.a = 9;
  m.wx = m.wz = 0;
  if (!p) return;
  u.heading = headingOf(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]);
  if (was !== i) {
    b.x.push = 0;
    tell(w, "push", p.pos);
  }
  b.x.pushAt = i;
  b.x.push += STEP / TIME.push;
  if (b.x.push < 1) return;
  // A quarter back: one kick makes it good again.
  turnIt(w, p, 3);
  tell(w, "pushed", p.pos);
  b.x.push = 0;
  b.x.pushAt = -1;
  b.x.rest = 9;
}

// --- What he does

const face = (w: World, b: Boss, rate = 5) => {
  const a = active(w).pos;
  b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), rate * STEP);
};
/** On his star he looks to the front, and only a little to the hero, so his face is in the picture. */
const front = (w: World, b: Boss) => {
  const a = active(w).pos;
  b.heading = turnTo(b.heading, Math.PI - clamp(Math.atan2(a[0] - b.pos[0], Math.max(4, a[2] - b.pos[2])), -0.6, 0.6), 5 * STEP);
};
function strut(w: World, b: Boss, first = 1): void {
  b.pos[0] = LARRY[0];
  b.pos[1] = 0;
  b.pos[2] = LARRY[2];
  go(b, "strut");
  b.x.next = (2.2 + w.tune.bossGap * 1.5) * first;
}
function breathe(w: World, b: Boss): void {
  b.x.turn++;
  b.x.struck = 0;
  go(b, "breath", b.x.show ? SHOW.breath : done(b) ? 1.5 : Math.max(TIME.breath, w.tune.bossWarn + 0.3));
  tell(w, "breath");
}
function aim(w: World, b: Boss): void {
  b.x.turn++;
  go(b, "aim", Math.max(TIME.aim, w.tune.bossWarn));
  b.x.prey = bossPrey(w).id;
  b.x.m0 = warnLine(w, b.pos, b.pos[0], b.pos[2] + 1, LINE, b.dur).id;
  point(w, b);
  tell(w, "aim");
}
function point(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  if (m?.shape.kind !== "line") return;
  const a = (w.byId.get(b.x.prey) ?? active(w)).pos;
  const x = a[0] - b.pos[0];
  const z = a[2] - b.pos[2];
  const d = hyp(x, z) || 1;
  b.heading = turnTo(b.heading, headingOf(x, z), 9 * STEP);
  const far = Math.max(2, cast(w.ground, b.pos[0], b.pos[2], x / d, z / d, Math.min(SLIDE.most, d + (d < SLIDE.near ? Math.min(SLIDE.more, SLIDE.near + SLIDE.less - d) : SLIDE.less)), 1, "ball"));
  b.x.dx = b.pos[0] + (x / d) * far;
  b.x.dz = b.pos[2] + (z / d) * far;
  m.shape.to[0] = b.x.dx;
  m.shape.to[2] = b.x.dz;
}
function drive(b: Boss, x: number, z: number, speed: number, turn: number): boolean {
  const dx = x - b.pos[0];
  const dz = z - b.pos[2];
  const d = hyp(dx, dz);
  const step = Math.min(d, speed * STEP);
  if (d > 1e-3) {
    if (turn) b.heading = turnTo(b.heading, headingOf(dx, dz), turn * STEP);
    b.pos[0] += (dx / d) * step;
    b.pos[2] += (dz / d) * step;
  }
  return d - step < 0.05;
}
const coming = (w: World) => w.state.ball.state === "flying" && w.kick.at === BOSS;

function hurt(w: World, b: Boss): void {
  gotOn(b);
  b.x.lost = b.stage;
  b.x.wakes = 0;
  go(b, "hurt", TIME.hurt);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  tell(w, "hurt");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[0] = LARRY[0] - 15 * (1 - k) ** 2;
    b.pos[2] = LARRY[2];
    b.heading = turnTo(b.heading, k < 0.75 ? Math.PI / 2 : Math.PI, 12 * STEP);
    if (b.t < b.dur) return;
    if (b.x.show && !w.state.brief) breathe(w, b);
    else strut(w, b, 1.3);
  },
  strut(w, b) {
    front(w, b);
    if (b.x.show) {
      if (b.t > 0.3) breathe(w, b);
      return;
    }
    if (lesson(w, b)) return;
    if (done(b)) {
      if (b.t > 0.45) breathe(w, b);
      return;
    }
    if (b.t < b.x.next || waitsForHim(w, b) || inUse(b).some((p) => p.act === "rise" || p.act === "turn")) return;
    // First he sings. Then he slides now and then, later every second time.
    if (b.x.turn % (b.stage === 1 ? 3 : 2) === (b.stage === 1 ? 2 : 1)) aim(w, b);
    else breathe(w, b);
  },
  breath(w, b) {
    front(w, b);
    strip(w, b);
    if (b.t < b.dur || inUse(b).some((p) => p.act === "turn")) return;
    b.x.leg = LEG;
    go(b, "roar", b.x.show ? SHOW.roar : TIME.roar + b.x.n * LEG);
    tell(w, "roar");
  },
  roar(w, b) {
    if (!b.x.struck && b.t >= LEG * (b.x.open + 1)) {
      b.x.struck = 1;
      if (b.x.open === b.x.n) {
        b.x.hits++;
        clear(w, b);
        go(b, "blown", b.x.show ? SHOW.blown : TIME.blown);
        tell(w, "blown");
        if (!b.x.show) gotOn(b);
        return;
      }
      blast(w, b);
    }
    if (b.t < b.dur) return;
    if (b.x.show) return demo(w, b);
    go(b, "laugh", TIME.laugh);
    tell(w, "laugh");
  },
  laugh(w, b) {
    front(w, b);
    if (b.t >= b.dur || (done(b) && b.t > 0.4)) strut(w, b);
  },
  blown(w, b) {
    if (b.t < b.dur) return;
    if (b.x.show) {
      go(b, "wake", SHOW.wake);
      return;
    }
    go(b, "dazed", mashes(w, b) ? 2.4 : TIME.dazed + 1.5 * Math.min(2, b.x.shows) + w.tune.dizzyMore);
    tell(w, "dazed");
  },
  dazed(w, b) {
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur || coming(w)) return;
    b.x.waits = 0;
    turnIt(w, speakers(b)[b.x.n - 1], 3);
    go(b, "wake", TIME.wake);
    tell(w, "wake");
  },
  wake(w, b) {
    front(w, b);
    if (b.t >= b.dur && w.state.phase === "boss") strut(w, b);
  },
  hurt(w, b) {
    if (b.t < b.dur * 0.4) return;
    if (b.stage < 3) {
      for (const p of inUse(b)) if (p.act !== "sink") go(p, "sink", TIME.sink);
      if (b.t < b.dur) return;
      b.stage++;
      b.x.turn = 0;
      b.x.spare = b.stage === 3 ? 1 : 0;
      lay(b);
      tell(w, "up", speakers(b)[0].pos);
      if (b.x.spare) hire(w, b);
      strut(w, b, 1.6);
      return;
    }
    if (b.t < b.dur) return;
    go(b, "dizzy", 8 + Math.min(3, 1.5 * b.x.wakes) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  aim(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.45) point(w, b);
    if (b.t < b.dur) return;
    go(b, "slide");
    tell(w, "slide");
  },
  slide(w, b) {
    const there = drive(b, b.x.dx, b.x.dz, SLIDE.speed, 0);
    b.pos[1] = 0;
    for (const p of inUse(b)) b.pos[1] = Math.max(b.pos[1], SLIDE.hop * (1 - (hyp(b.pos[0] - p.pos[0], b.pos[2] - p.pos[2]) / 4) ** 2));
    const m = findWarning(w, b.x.m0);
    if (m) for (const u of units(w)) if (u.side === "hero" && flatDist(u.pos, b.pos) < 2 && covers(m, u.pos[0], u.pos[2])) hitHero(w, u, "slide");
    if (!there) return;
    b.pos[1] = 0;
    clear(w, b);
    go(b, "back");
    b.x.wait = 0.9;
    tell(w, "back");
  },
  back(w, b) {
    if (b.t < b.x.wait) return;
    // Round his speakers, and not through them.
    const p = inUse(b).find((o) => distToLine(o.pos[0], o.pos[2], b.pos[0], b.pos[2], LARRY[0], LARRY[2]) < SPEAKER.r + R && b.pos[2] > o.pos[2] - 1.5);
    const side = p ? (b.pos[0] >= p.pos[0] ? 1 : -1) : 0;
    if (drive(b, p ? p.pos[0] + side * 3.4 : LARRY[0], p ? p.pos[2] - 2.2 : LARRY[2], 6.6, 9) && !p) strut(w, b);
  },
  dizzy(w, b) {
    pushOut(w.ground, b.pos, 1);
    b.pos[1] = 0;
    stagger(w, b, 0.9, 1);
    if (b.t < b.dur) return;
    // He has found his wig again.
    b.x.wakes++;
    b.x.lost = 2;
    turnIt(w, speakers(b)[b.x.n - 1], 3);
    go(b, "back");
    b.x.wait = 0.4;
    tell(w, "wake");
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

/** The show, after the first roar: a friend turns the speaker, two times. */
function demo(w: World, b: Boss): void {
  const p = speakers(b)[0];
  if (p.act !== "turn" && !isRight(p)) {
    turnIt(w, p);
    tell(w, "turn", p.pos);
  }
  if (isRight(p)) strut(w, b);
}
/** The partner flies to the first speaker that is wrong and turns it. The kick at him is for the player. */
function lesson(w: World, b: Boss): boolean {
  if (!b.x.teach) {
    if (!wantsLesson(w, b) || done(b)) return false;
    beginLesson(b);
    b.t = 0;
  }
  const u = teacherOf(w);
  if (!u || done(b) || b.t > 12) {
    b.x.teach = 0;
    return false;
  }
  const p = speakers(b)[b.x.open];
  if (p?.act === "wrong" && p.t > 0.45 && flatDist(u.pos, p.pos) < 3) {
    turnIt(w, p);
    tell(w, "teach", p.pos);
  }
  return true;
}
/** What the sign is about: the speaker that the button would turn now, or else the first one that is wrong. */
function wanted(w: World, b: Boss): Speaker | null {
  const t = w.state.target;
  const all = speakers(b);
  if (t !== null && t < BOSS && all[-2 - t]?.act === "wrong") return all[-2 - t];
  return inUse(b).find((p) => !isRight(p)) ?? null;
}

const some: Spot[] = [];
const him = makeSpot(BOSS);
him.r = 1.3;
const each = [0, 1, 2].map((i) => {
  const s = makeSpot(-2 - i);
  s.r = SPEAKER.r;
  s.pick = true;
  return s;
});
const solid: Bulk[] = [];
const body = makeBulk(0, R);
const blocks = [0, 1, 2].map(() => makeBulk(0, SPEAKER.r));
const shown: V3[] = [];

export const rocker: BossRules = {
  intro: 6,
  progress: ["right", "blown"],
  create(w, stage) {
    const b: Boss = {
      id: "rocker", pos: [LARRY[0] - 15, 0, LARRY[2]], vel: [0, 0, 0], heading: Math.PI / 2, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: [0, 1, 2].map((i): Speaker => ({ id: `s${i}`, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0, q: 0, whirl: 0, place: CHAINS[2][i] })),
      x: { open: 0, n: 0, far: 0, leg: LEG, lost: stage - 1, hits: 0, show: 1, key: -1, push: 0, pushAt: -1, next: 0, turn: 0, crew: 0, spare: 0, rest: 0, m0: 0, prey: 0, dx: 0, dz: 0, seen: 0, wakes: 0, waits: 0, wait: 0, struck: 0, aimed: 0, ...aidX() },
    };
    lay(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.show = 0;
    b.x.hits = b.x.turn = 0;
    clear(w, b);
    // After the show the speaker looks at the player again.
    const p = speakers(b)[0];
    if (p.q !== p.place.first) {
      p.q = p.place.first;
      go(p, "wrong");
    }
    if (b.stage === 3) hire(w, b);
    b.heading = Math.PI;
    strut(w, b, 1.3);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    if (!GONE_AWAY.has(b.act)) stepSpeakers(w, b);
    ACTS[b.act](w, b);
    if (w.state.phase === "boss") stepCrew(w, b);
    stepKeys(w, b.x);
    b.x.aimed = w.state.target !== null && w.state.target < BOSS ? 1 : 0;
    const small = b.act === "dizzy" || b.act === "carried" || b.act === "flying";
    if (b.act !== "jailed") b.size += ((small ? SMALL : 1) - b.size) * Math.min(1, STEP * (small ? 9 : 5));
    b.solid = b.act === "dazed" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.show || w.state.phase !== "boss") return some;
    if (b.act === "dazed" || ON_STAR.has(b.act)) {
      him.x = b.pos[0];
      him.z = b.pos[2];
      him.sure = b.act === "dazed";
      some.push(him);
    }
    if (TURNS.has(b.act)) inUse(b).forEach((p, i) => {
      if (p.act !== "wrong") return;
      each[i].x = p.pos[0];
      each[i].z = p.pos[2];
      some.push(each[i]);
    });
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!GONE_AWAY.has(b.act)) inUse(b).forEach((p, i) => {
      if (p.act === "off" || p.act === "sink") return;
      blocks[i].x = p.pos[0];
      blocks[i].z = p.pos[2];
      solid.push(blocks[i]);
    });
    if (GONE_AWAY.has(b.act) || b.act === "slide" || b.act === "enter" || b.act === "dizzy") return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (GONE_AWAY.has(b.act) || b.x.show || b.x.seen === w.kick.id) return null;
    // A ball that is meant for him flies over the speakers.
    if (w.kick.at !== BOSS) for (let i = 0; i < b.x.n; i++) {
      const p = speakers(b)[i];
      if (p.act === "off" || p.act === "sink" || p.act === "rise" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > SPEAKER.r + (w.kick.at === -2 - i ? BALL.r : 0)) continue;
      // Meant for another one: over this one too.
      if (w.kick.at < BOSS && w.kick.at !== -2 - i) continue;
      b.x.seen = w.kick.id;
      const good = kicked(w, b, i);
      if (good) say(w, { type: "ballHit", unit: -2 - i, pos: at(p.pos), row: 0 });
      else say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
      return good ? "hit" : "blocked";
    }
    if (!(AWAKE.has(b.act) || b.act === "dazed" || b.act === "wake") || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "dazed") {
      hurt(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "strum");
    return "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    if (b.x.show) return false;
    if (b.act === "dazed" && (aimed === BOSS || hyp(b.pos[0] - x, b.pos[2] - z) < r + 0.8)) {
      hurt(w, b);
      return true;
    }
    const i = aimed !== undefined && aimed < BOSS ? -2 - aimed : inUse(b).findIndex((p) => p.act === "wrong" && hyp(p.pos[0] - x, p.pos[2] - z) < r + 0.6);
    if (i < 0 || speakers(b)[i]?.act !== "wrong") return false;
    const good = kicked(w, b, i);
    if (good) say(w, { type: "ballHit", unit: -2 - i, pos: at(speakers(b)[i].pos), row: 0 });
    return good;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w, id) => (id < BOSS ? speakers(boss(w))[-2 - id].pos : boss(w).pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (b.act === "dazed") shown.push(b.pos);
    return shown;
  },
  /** In a lesson the partner goes to the speaker. */
  across(w) {
    const b = boss(w);
    const p = b.x.teach ? speakers(b)[Math.min(b.x.open, b.x.n - 1)] : null;
    if (!p) return null;
    const x = p.pos[0] + (p.pos[0] < -1 ? 2 : -2);
    return isFree(w.ground, x, p.pos[2] + 1, 0.6) ? [x, 0, p.pos[2] + 1] : [p.pos[0], 0, p.pos[2] + 2.2];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 3 + w.tune.dizzyMore);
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
    if (b.x.show) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    const plain = canKick(active(w)) ? "kick" : "stick";
    if (b.act === "dazed") return { hint: plain, at: b.pos, first: true };
    if (!TURNS.has(b.act)) return null;
    const u = crewOf(w, b);
    if (u && b.x.pushAt >= 0) return { hint: w.state.target === u.id ? plain : "crew", at: u.pos };
    const p = wanted(w, b);
    return p ? { hint: "turn", at: p.pos } : null;
  },
};
