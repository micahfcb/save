/**
 * The Sock Monster. One giant knitted sock that lives in five holes and eats everything that flies into his mouth.
 * The ball tastes good, and he gives it back. A pepper makes him sick: go to a pepper, and kick it into his mouth.
 *
 * SIZE. 4.3 m high, `pos` is the middle of the hole on the ground, `heading` out of his face. Size 0.42 when he is carried.
 * The open mouth is 2.7 m high and 1.85 m before `pos`. In a bite he reaches up to 8 m.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   rise 1.8     the tip trembles, then he shoots up (intro)
 *   show 7       swallows a ball of yarn, licks a pepper, turns green and shakes himself (intro, nobody can be hurt). See SHOW
 *   under        gone. `pos` is still the old hole
 *   shake 1.4    the next hole trembles, with a warned ring
 *   up 0.6       whoever stood on the hole is thrown
 *   look 0.8
 *   aim -> bite 0.35    the hero is near: a warned lane, and he bites to its end. The lane stays until the bite is over
 *   load -> spit 0.3    the hero is far: a warned lane, and he spits a button along it. The same for a ball that he has swallowed
 *   hungry       the mouth stands open. A ball at him is swallowed now
 *   tied 7.5     round 3: somebody has pulled the thread. He cannot dive, his mouth stands open, and he stays tied until two peppers were in it
 *   swallow 1.2  the lump goes down
 *   burp 1.6     round 1, stage 1: the ball comes back to the hero, soft and harmless
 *   sick 1.2     it was a pepper
 *   yum 4        sprinkles taste like candy: he stays up with his mouth open, once each time he comes up
 *   down 0.7
 *   dizzy        hangs over the rim and can be lifted. Then carried, flying, jailed, slip 1.2 (sinks through the floor of the jail)
 *
 * ROUNDS. 2: he is wary, a pepper counts only while his mouth stands open (`hungry`, `yum`). In stage 3 two holes tremble: he comes out of
 * the one with the ball of yarn on its rim. 3: he is a coward too. The first pepper of each stage he sees coming: he dives (event
 * `dive`, acts down, under, up in the same hole), and it falls into the wool behind him (event `miss`). From then on they
 * count, also on a later visit. While he is tied he cannot dive.
 *
 * From stage 2 on the second pepper of a stage wants a kick from near its plant (NEAR).
 *
 * STAGES. 1: one pepper, one attack each time. 2: two peppers, two attacks. 3: two peppers, two attacks, and a grabber helps him.
 *
 * PARTS (boss.parts), always two. Ids in events: -2 and -3.
 *   spit     "none", "fly": the ball of yarn in `rise` and `show`, later a button. With `x.ball` 1 it is the ball, see `state.ball`
 *   thread   "none", "out": round 3, its end lies on the rim at `pos` from his first attack on, and Grab pulls it, "tight": he is tied, `pos` stays
 *
 * X
 *   mouth    0 shut to 1 open. It also opens for a pepper that flies to him
 *   gulp     0 to 1: the lump on its way from the mouth to the cuff. -1 none
 *   ate      what the lump is: 1 the ball or yarn, 2 a pepper, 3 sprinkles
 *   sick     0 to 1
 *   hole     0 to 4, by place in HOLES. fake: a hole that only trembles, or -1
 *   tx, tz   the end of the lane, in `aim` and `bite`
 *   ball     1 while he spits the ball
 *   hits     peppers in this stage. need: so many until he is dizzy
 *   m0       id of the warning of the lane. m1: the one of the ring. 0 none
 *   m2       id of the ring of the hole that only trembles
 *   wide     1 when a pepper counts. In round 1 from his first attack on (stage 1: at once), later only while his mouth stands open
 *   at, took  the plant of the lesson, by place in `props`, and its length so far. The rest of the help is in aid.ts (event `teach`)
 *   (own memory of the rules: holds, flew, turn, sweet, seen, dived, back, calls)
 *
 * EVENTS { type: "boss", what }
 *   rise, show, shake, up, bite, spit, swallow (the ball), taste (a pepper), burp, sick, pat (a ball at his wool), yum, down, full (he is
 *   dizzy), thread (it was pulled), dive (he saw a pepper coming), miss (it fell behind him), wake, shut, slip, end. For a pepper: `propOff` when it is picked, `propOn` when a new one is ripe, `pepperSwing`.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { HOLES } from "../../worlds/felt.ts";
import { aidX, beginLesson, gotOn, hammers, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { canKick, kick } from "../ball.ts";
import { coming, freeWay, pepperPays, ripe } from "../peppers.ts";
import { BALL } from "../tuning.ts";
import { sendHunter, win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

/** gx, gz: where it flies. */
type Part = NonNullable<Boss["parts"]>[number] & { gx: number; gz: number };

const SMALL = 0.42;
/** So wide he is while he stands in his hole. */
const R = 1.2;
const MOUTH = { up: 2.7, out: 1.2 };
const RING = 1.9;
const BITE = { near: 8, w: 1.8, past: 0.9, snap: 0.13 };
const SPIT = { w: 1.5, far: 24, past: 4, speed: 15, hit: 0.9, low: 0.55 };
const TIME = { tied: 7.5, /** After a dive he peeps out for so much longer: time to reach the thread. */ peep: 2.5, hide: 0.35, rise: 1.8, show: 7, shake: 1.4, up: 0.6, look: 0.8, bite: 0.35, spit: 0.3, swallow: 1.2, burp: 1.6, sick: 1.2, yum: 4, down: 0.7, slip: 1.2 };
/** Seconds of `show`: the yarn has reached his mouth, it is down, he feels the pepper, and he shakes it off. */
const SHOW = { yarn: 1.1, down: 2.3, sick: 4.7, well: 5.9 };
const YARN: V3 = [-3, 0.5, 3];
/** The ball leaves at this share of `burp`, and is so long in the air. */
const BURP = { at: 0.34, fly: 0.8 };
/** The end of the thread: so far from the middle of the hole, and so far beside the line to the hero. */
const THREAD = { out: 1.9, aside: 0.6, /** The sign shows from so near. */ call: 7 };
/** A pepper that he has seen coming falls down so far behind him. */
const BEHIND = 1.6;
/** Grabbers beside him, by stage. */
const FANS = [0, 0, 1];

/** From stage 2 on a pepper wants a kick from so near. The arrow leads there. */
const NEAR = 3.2;

const boss = (w: World) => w.state.boss!;
const button = (b: Boss) => b.parts![0] as Part;
const thread = (b: Boss) => b.parts![1] as Part;
const THREAD_ID = -3;
const wary = (w: World) => w.state.setup.round > 1;
const coward = (w: World) => w.state.setup.round > 2;
const UP = new Set(["up", "look", "aim", "load", "bite", "spit", "hungry", "yum", "tied"]);
const OPEN = new Set(["hungry", "yum", "tied"]);
const FULL = new Set(["swallow", "burp", "sick"]);
const stands = (b: Boss) => UP.has(b.act) || FULL.has(b.act);
const early = (b: Boss) => b.act === "rise" || b.act === "show";

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const now = (b: Boss, t: number) => b.t >= t && b.t - STEP < t;
const soft = (k: number) => clamp(k, 0, 1) ** 2 * (3 - 2 * clamp(k, 0, 1));

const lips: V3 = [0, 0, 0];
/** Inside the open mouth. */
function mouth(b: Boss): V3 {
  const away = b.x.back === 1;
  const out = away ? -BEHIND : MOUTH.out;
  lips[0] = b.pos[0] + dirX(b.heading) * out;
  lips[1] = away ? 0.4 : MOUTH.up;
  lips[2] = b.pos[2] + dirZ(b.heading) * out;
  return lips;
}
/** Ends everything that he has announced. */
function calm(w: World, b: Boss): void {
  endWarning(w, b.x.m0);
  endWarning(w, b.x.m1);
  endWarning(w, b.x.m2);
  b.x.m0 = b.x.m1 = b.x.m2 = 0;
  b.x.fake = -1;
  go(button(b), "none");
  go(thread(b), "none");
}
function look(w: World, b: Boss, rate: number): void {
  const p = bossPrey(w);
  b.heading = turnTo(b.heading, headingOf(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]), rate * STEP);
}

// --- Holes and peppers

const reaches = (w: World, prop: number, hole: number) => freeWay(w, prop, HOLES[hole][0], HOLES[hole][1]);
/** The pepper that a player should kick for this hole: ripe, with a free way, and near. -1 none. */
function pepperFor(w: World, hole: number): number {
  const a = active(w);
  let best = Infinity;
  let found = -1;
  w.spec.props.forEach((p, i) => {
    const d = flatDist(p.pos, a.pos);
    if (d >= best || !ripe(w, i) || !reaches(w, i, hole)) return;
    best = d;
    found = i;
  });
  return found;
}
/** A hole in the picture, not too near and not too far, with a ripe pepper that is not far from the hero. */
function choose(w: World, b: Boss): number {
  const a = active(w);
  let best = Infinity;
  let found = 0;
  HOLES.forEach(([x, z], i) => {
    const d = hyp(x - a.pos[0], z - a.pos[2]);
    const off = Math.abs(wrap(headingOf(x - a.pos[0], z - a.pos[2]) - w.camera));
    const p = pepperFor(w, i);
    const pepper = p < 0 ? 25 : flatDist(w.spec.props[p].pos, a.pos) * 0.3;
    const value = (i === b.x.hole ? 5 : 0) + Math.max(0, 7 - d) * 2 + Math.max(0, d - 13) * 1.2 + Math.max(0, off - 0.5) * 5 + pepper + w.rnd() * 3;
    if (value >= best) return;
    best = value;
    found = i;
  });
  return found;
}
/** A second hole that trembles too: the one nearest to the hero, but not under his feet. */
function other(w: World, b: Boss): number {
  const a = active(w);
  let best = Infinity;
  let found = -1;
  HOLES.forEach(([x, z], i) => {
    const d = hyp(x - a.pos[0], z - a.pos[2]);
    if (i === b.x.hole || d < 4 || d >= best) return;
    best = d;
    found = i;
  });
  return found;
}
/** The next hole begins to tremble. */
function shake(w: World, b: Boss): void {
  b.x.hole = choose(w, b);
  b.x.turn = 0;
  // In stage 1 a pepper counts as soon as he is up. Later he has to be dodged once before.
  b.x.wide = b.stage === 1 ? 1 : 0;
  b.x.sweet = 0;
  b.x.back = 0;
  b.size = 1;
  b.pos[0] = HOLES[b.x.hole][0];
  b.pos[1] = 0;
  b.pos[2] = HOLES[b.x.hole][1];
  const p = bossPrey(w);
  b.heading = headingOf(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]);
  go(b, "shake", TIME.shake + 0.4 * Math.max(0, w.tune.ease));
  b.x.m1 = warnRing(w, b.pos[0], b.pos[2], RING, b.dur).id;
  b.x.fake = wary(w) && b.stage === 3 ? other(w, b) : -1;
  if (b.x.fake >= 0) b.x.m2 = warnRing(w, HOLES[b.x.fake][0], HOLES[b.x.fake][1], RING, b.dur).id;
  tell(w, "shake");
}
function down(w: World, b: Boss): void {
  calm(w, b);
  go(b, "down", TIME.down);
  tell(w, "down");
}

// --- Help

/**
 * The lesson: the partner flies to a pepper that would reach him now and waits beside it. When more than one is missing and he has a ball he kicks it himself, and the last one is always
 * left to the child. Whoever plays Super Sprinkle and has thrown him candy gets the kick for it. After a lesson a pepper counts from any distance.
 */
const LESSON = { longest: 12, beside: 2, hungry: 1.2 };
const beside: V3 = [0, 0, 0];
const eased = (w: World, b: Boss) => b.x.shows > 0 && w.tune.aid > 0 && !hammers(b);
function lesson(w: World, b: Boss): void {
  if (w.state.phase !== "boss") return;
  const candy = b.act === "yum" && eased(w, b) && !canKick(active(w));
  if (!b.x.teach) {
    if (!UP.has(b.act) || coming(w) || !(candy || wantsLesson(w, b))) return;
    const i = pepperFor(w, b.x.hole);
    if (i < 0) return;
    if (candy) b.x.teach = 1;
    else {
      beginLesson(b);
      tell(w, "teach", w.spec.props[i].pos);
    }
    b.x.at = i;
    b.x.took = 0;
  }
  const u = teacherOf(w);
  b.x.took += STEP;
  if (!u || b.x.took > LESSON.longest || active(w).carries !== undefined || !UP.has(b.act) || !ripe(w, b.x.at) || coming(w)) {
    b.x.teach = 0;
    return;
  }
  const p = w.spec.props[b.x.at].pos;
  const to = behind(b, p);
  if (hyp(u.pos[0] - to[0], u.pos[2] - to[2]) > 1 || (!candy && b.x.hits >= b.x.need - 1) || !pepperPays(w, b.x.at, u.pos[0], u.pos[2]) || !canKick(u) || w.state.ball.state !== "ready") return;
  w.shot.heading = headingOf(p[0] - u.pos[0], p[2] - u.pos[2]);
  kick(w, u);
}
/** Beside the plant, on the side away from him. */
function behind(b: Boss, p: V3): V3 {
  const d = hyp(p[0] - b.pos[0], p[2] - b.pos[2]) || 1;
  beside[0] = p[0] + ((p[0] - b.pos[0]) / d) * LESSON.beside;
  beside[2] = p[2] + ((p[2] - b.pos[2]) / d) * LESSON.beside;
  return beside;
}

// --- The lane

/** Where a bite or a button would end now: past the hero, or at the wall that is in the way. */
function point(w: World, b: Boss): void {
  const p = bossPrey(w);
  const g = button(b);
  const dx = p.pos[0] - b.pos[0];
  const dz = p.pos[2] - b.pos[2];
  const d = hyp(dx, dz) || 1;
  const want = b.act === "aim" ? Math.min(BITE.near, d + BITE.past) : Math.min(SPIT.far, d + SPIT.past);
  const far = Math.max(2, cast(w.ground, b.pos[0], b.pos[2], dx / d, dz / d, want, 0.4, "ball"));
  g.gx = b.x.tx = b.pos[0] + (dx / d) * far;
  g.gz = b.x.tz = b.pos[2] + (dz / d) * far;
  const line = findWarning(w, b.x.m0);
  if (line?.shape.kind !== "line") return;
  line.shape.to[0] = g.gx;
  line.shape.to[2] = g.gz;
}
function attack(w: World, b: Boss, ball = 0): void {
  const bites = !ball && flatDist(bossPrey(w).pos, b.pos) < BITE.near;
  b.x.ball = ball;
  b.x.turn++;
  go(b, bites ? "aim" : "load", Math.max(1.3, w.tune.bossWarn));
  b.x.m0 = warnLine(w, b.pos, b.pos[0], b.pos[2], bites ? BITE.w : SPIT.w, b.dur).id;
  point(w, b);
}
/** The lane follows the hero, and stops well before the bite. True when it is time. */
function aimed(w: World, b: Boss): boolean {
  if (b.dur - b.t > w.tune.commit) point(w, b);
  b.heading = turnTo(b.heading, headingOf(b.x.tx - b.pos[0], b.x.tz - b.pos[2]), 5 * STEP);
  return b.t >= b.dur;
}
function endLane(w: World, b: Boss): void {
  endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
const hungry = (w: World, b: Boss) => go(b, "hungry", w.tune.bossRest + 1.8 + (eased(w, b) ? LESSON.hungry * Math.min(3, b.x.shows) : 0));
/** Round 3, after his first attack: the end of the thread has come loose, and lies there until he goes down. */
function loose(w: World, b: Boss): void {
  if (!coward(w) || thread(b).act !== "none") return;
  const t = thread(b);
  const a = active(w);
  const h = headingOf(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]) + THREAD.aside;
  t.heading = h;
  t.pos[0] = b.pos[0] + dirX(h) * THREAD.out;
  t.pos[1] = 0.25;
  t.pos[2] = b.pos[2] + dirZ(h) * THREAD.out;
  go(t, "out");
  // After a dive the sign for the thread and the arrow to a pepper take turns, visit by visit. So both ways are shown.
  b.x.calls++;
}
/** Tied: he cannot dive and cannot shut his mouth. */
function tie(w: World, b: Boss): void {
  b.x.wide = 1;
  go(b, "tied", TIME.tied + w.tune.dizzyMore);
}
/** Round 3: he sees the first pepper coming. */
function startle(w: World, b: Boss): void {
  if (b.act !== "hungry" || !coward(w) || b.x.dived || !coming(w)) return;
  calm(w, b);
  b.x.dived = b.x.back = 1;
  b.x.calls = 0;
  go(b, "down", TIME.down);
  tell(w, "dive");
}
/** After an attack: another one, or his mouth stands open. */
function next(w: World, b: Boss): void {
  b.x.wide = 1;
  loose(w, b);
  if (b.x.turn < (b.stage > 1 ? 2 : 1)) go(b, "look", TIME.look);
  else hungry(w, b);
}

/** A button, or the ball that he has swallowed, on its way along the lane. */
function stepSpit(w: World, b: Boss): void {
  const g = button(b);
  if (g.act !== "fly" || early(b)) return;
  const dx = g.gx - g.pos[0];
  const dz = g.gz - g.pos[2];
  const d = hyp(dx, dz);
  const step = Math.min(d, SPIT.speed * STEP);
  if (d > 1e-6) {
    g.pos[0] += (dx / d) * step;
    g.pos[1] += (SPIT.low - g.pos[1]) * 0.09;
    g.pos[2] += (dz / d) * step;
  }
  if (b.x.ball) carryBall(w, g.pos[0], g.pos[1], g.pos[2]);
  const line = findWarning(w, b.x.m0);
  for (const u of units(w)) if (u.side === "hero" && line && covers(line, u.pos[0], u.pos[2]) && hyp(u.pos[0] - g.pos[0], u.pos[2] - g.pos[2]) < SPIT.hit) hitHero(w, u, "spit");
  if (d > step + 1e-6) return;
  endLane(w, b);
  go(g, "none");
  if (b.x.ball) giveBack(w, b);
}

// --- The ball that he has swallowed

function carryBall(w: World, x: number, y: number, z: number): void {
  const ball = w.state.ball;
  w.kick.t = 0;
  ball.state = "returning";
  ball.back = 0;
  // In and out of his belly is not a movement.
  const jump = ball.pos[1] < 0 || y < 0 ? 0 : 1 / STEP;
  ball.vel[0] = (x - ball.pos[0]) * jump;
  ball.vel[1] = (y - ball.pos[1]) * jump;
  ball.vel[2] = (z - ball.pos[2]) * jump;
  ball.pos[0] = x;
  ball.pos[1] = y;
  ball.pos[2] = z;
}
/** From here it comes back by itself, as after a kick. */
function giveBack(w: World, b: Boss): void {
  if (!b.x.holds) return;
  b.x.holds = b.x.ball = b.x.flew = 0;
  w.kick.t = 0;
  w.kick.dur = BALL.back * 0.7;
}
function stepHeld(w: World, b: Boss): void {
  if (!b.x.holds || (b.x.ball && button(b).act === "fly")) return;
  const m = mouth(b);
  if (b.act === "swallow" && b.t < 0.1) {
    carryBall(w, m[0], m[1], m[2]);
    return;
  }
  if (b.act !== "burp" || b.t < b.dur * BURP.at) {
    carryBall(w, b.pos[0], -3, b.pos[2]);
    return;
  }
  // In a soft arc to the foot of the hero, wherever he goes.
  const k = (b.x.flew = Math.min(1, b.x.flew + STEP / BURP.fly));
  const a = active(w);
  carryBall(w, m[0] + (a.pos[0] + dirX(a.heading) * 0.75 - m[0]) * k, m[1] + (0.45 - m[1]) * k + Math.sin(k * Math.PI) * 0.8, m[2] + (a.pos[2] + dirZ(a.heading) * 0.75 - m[2]) * k);
  if (k < 1) return;
  b.x.holds = b.x.flew = 0;
  w.kick.dur = STEP;
}
/** Round 1, stage 1: who has tried the ball loses nothing but a moment. */
const gentle = (w: World, b: Boss) => w.state.setup.round === 1 && b.stage === 1;

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    if (b.t < b.dur) return;
    go(b, "show", TIME.show);
    go(button(b), "fly", SHOW.yarn);
    tell(w, "show");
  },
  show(w, b) {
    const g = button(b);
    if (g.act === "fly") {
      const k = soft(b.t / SHOW.yarn) * 0.84;
      g.pos[0] = YARN[0] + (b.pos[0] - YARN[0]) * k;
      g.pos[1] = YARN[1] + 2.2 * soft((b.t - 0.65) / 0.45);
      g.pos[2] = YARN[2] + (b.pos[2] - YARN[2]) * k;
      g.heading = headingOf(b.pos[0] - YARN[0], b.pos[2] - YARN[2]);
    }
    if (now(b, SHOW.yarn)) {
      go(g, "none");
      b.x.ate = 1;
      tell(w, "swallow");
    }
    b.x.gulp = b.t >= SHOW.yarn && b.t < SHOW.down ? (b.t - SHOW.yarn) / (SHOW.down - SHOW.yarn) : -1;
    b.x.sick = b.t >= SHOW.sick && b.t < SHOW.well ? 1 : 0;
    if (now(b, SHOW.sick)) tell(w, "sick");
    if (b.t >= b.dur) hungry(w, b);
  },
  under(w, b) {
    if (b.t < b.dur || w.state.phase !== "boss") return;
    if (b.x.back) {
      // He peeps out of the same hole, as soon as the pepper has come down behind him.
      if (coming(w)) return;
      b.x.back = 2;
      go(b, "up", TIME.up);
      tell(w, "up");
    } else if (active(w).act !== "squashed" && !waitsForHim(w, b)) shake(w, b);
  },
  shake(w, b) {
    look(w, b, 4);
    if (b.t < b.dur) return;
    const ring = findWarning(w, b.x.m1);
    for (const u of units(w)) if (u.side === "hero" && ring && covers(ring, u.pos[0], u.pos[2])) hitHero(w, u, "pop");
    endWarning(w, b.x.m1);
    endWarning(w, b.x.m2);
    b.x.m1 = b.x.m2 = 0;
    b.x.fake = -1;
    go(b, "up", TIME.up);
    tell(w, "up");
  },
  up(w, b) {
    look(w, b, 4);
    if (b.t < b.dur) return;
    if (b.x.back) {
      b.x.back = 0;
      loose(w, b);
      hungry(w, b);
      b.dur += TIME.peep;
    } else go(b, "look", TIME.look);
  },
  look(w, b) {
    look(w, b, 5);
    if (b.t >= b.dur && !coming(w) && !waitsForHim(w, b)) attack(w, b);
  },
  aim(w, b) {
    if (!aimed(w, b)) return;
    go(b, "bite", TIME.bite);
    tell(w, "bite", [b.x.tx, 0, b.x.tz]);
  },
  bite(w, b) {
    const line = findWarning(w, b.x.m0);
    if (now(b, BITE.snap) && line) for (const u of units(w)) if (u.side === "hero" && covers(line, u.pos[0], u.pos[2])) hitHero(w, u, "bite");
    if (b.t < b.dur) return;
    endLane(w, b);
    next(w, b);
  },
  load(w, b) {
    if (!aimed(w, b)) return;
    const g = button(b);
    const m = mouth(b);
    go(b, "spit", TIME.spit);
    go(g, "fly");
    g.pos[0] = m[0];
    g.pos[1] = m[1];
    g.pos[2] = m[2];
    g.heading = headingOf(b.x.tx - b.pos[0], b.x.tz - b.pos[2]);
    tell(w, "spit");
  },
  spit(w, b) {
    if (b.t < b.dur || button(b).act === "fly") return;
    // With the ball he has had his turn: the mouth is shut, and he dives.
    if (b.x.ate === 1) down(w, b);
    else next(w, b);
  },
  hungry(w, b) {
    look(w, b, 3);
    if (b.t >= b.dur && !coming(w)) down(w, b);
  },
  tied(w, b) {
    look(w, b, 2);
    if (b.t >= b.dur && !coming(w)) down(w, b);
  },
  swallow(w, b) {
    b.x.gulp = Math.min(1, b.t / b.dur);
    if (b.t < b.dur) return;
    if (b.x.ate === 2) {
      go(b, "sick", TIME.sick);
      tell(w, "sick");
    } else if (gentle(w, b)) {
      go(b, "burp", TIME.burp);
      tell(w, "burp");
    } else attack(w, b, 1);
  },
  burp(w, b) {
    look(w, b, 4);
    if (b.t >= b.dur && !b.x.holds) down(w, b);
  },
  sick(w, b) {
    if (b.t < b.dur) return;
    if (b.x.hits < b.x.need) {
      if (thread(b).act === "tight") tie(w, b);
      else down(w, b);
      return;
    }
    go(thread(b), "none");
    go(b, "dizzy", 6 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  yum(w, b) {
    look(w, b, 2);
    if (b.t >= b.dur && !coming(w)) down(w, b);
  },
  down(w, b) {
    if (b.t < b.dur) return;
    b.x.ate = 0;
    if (b.x.back) go(b, "under", TIME.hide);
    else go(b, "under", Math.max(0.5, w.tune.bossGap * 0.6));
  },
  dizzy(w, b) {
    if (b.t < b.dur) return;
    // He creeps back into the wool, and one pepper less is missing next time.
    b.x.hits = b.x.need - 1;
    tell(w, "wake");
    down(w, b);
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
    gotOn(b);
    b.x.hits = b.x.dived = 0;
    b.x.need = 2;
    go(b, "slip", TIME.slip);
    tell(w, "slip");
  },
  slip(w, b) {
    if (b.t < b.dur) return;
    shake(w, b);
    for (let i = 0; i < FANS[b.stage - 1]; i++) sendHunter(w, FANS[b.stage - 1]);
  },
};

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];

export const sock: BossRules = {
  intro: TIME.rise + TIME.show,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    const part = (id: string): Part => ({ id, pos: [p[0], 0, p[2]], heading: Math.PI, act: "none", t: 0, dur: 0, gx: 0, gz: 0 });
    return {
      id: "sock", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "rise", t: 0, dur: TIME.rise, size: 1, solid: 0,
      parts: [part("spit"), part("thread")],
      x: {
        mouth: 0, gulp: -1, ate: 0, sick: 0, hole: HOLES.findIndex(([x, z]) => x === p[0] && z === p[2]), fake: -1, tx: 0, tz: 0, ball: 0,
        hits: 0, need: stage === 1 ? 1 : 2, m0: 0, m1: 0, m2: 0, dived: 0, calls: 0, back: 0, holds: 0, flew: 0, turn: 0, wide: 1, sweet: 0, seen: 0, at: 0, took: 0, ...aidX(),
      },
    };
  },
  begin(w) {
    const b = boss(w);
    calm(w, b);
    b.x.ate = 0;
    if (early(b)) hungry(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (b.act === "hungry") startle(w, b);
    stepAid(w, b);
    lesson(w, b);
    ACTS[b.act](w, b);
    if (wary(w)) b.x.wide = OPEN.has(b.act) ? 1 : 0;
    stepSpit(w, b);
    stepHeld(w, b);
    if (b.act !== "swallow" && b.act !== "show") b.x.gulp = -1;
    if (!early(b)) b.x.sick = b.act === "sick" || b.act === "dizzy" ? 1 : b.act === "carried" ? 0.35 : 0;
    b.x.mouth = clamp(b.x.mouth + ((coming(w) && !b.x.back) || OPEN.has(b.act) ? STEP : -STEP) / 0.25, 0, 1);
    b.solid = stands(b) || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (!UP.has(b.act)) return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    // A ball does him good. Sprinkles hold him up, once each time.
    bodySpot.sure = active(w).kind === "sprinkle" && !b.x.sweet;
    some.push(bodySpot);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!stands(b) && b.act !== "show") return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if ((!stands(b) && b.act !== "show") || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "hungry" && w.state.phase === "boss" && !coming(w)) {
      b.x.ate = 1;
      b.x.holds = 1;
      b.x.flew = 0;
      go(b, "swallow", TIME.swallow);
      tell(w, "swallow");
      return "swallowed";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    // What flies already comes down. He waits until his mouth is free.
    if (!UP.has(b.act) || b.act === "spit" || b.act === "tied" || b.x.sweet || coming(w) || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    calm(w, b);
    giveBack(w, b);
    b.x.sweet = b.x.wide = 1;
    b.x.ate = 3;
    go(b, "yum", TIME.yum + w.tune.dizzyMore);
    tell(w, "yum");
    return true;
  },
  pepper: {
    open(w, i, x, z) {
      const b = boss(w);
      const p = w.spec.props[i].pos;
      // A plant behind his back: the ball would only meet him.
      if (b.stage > 1 && b.x.hits > 0 && !eased(w, b) && hyp(p[0] - x, p[2] - z) > NEAR) return false;
      return UP.has(b.act) && !!b.x.wide && !b.x.holds && reaches(w, i, b.x.hole) && distToLine(b.pos[0], b.pos[2], x, z, p[0], p[2]) > R + BALL.r;
    },
    mouth: (w) => mouth(boss(w)),
    taste(w) {
      const b = boss(w);
      if (b.x.back) {
        tell(w, "miss", mouth(b));
        return true;
      }
      // He is stretched out along the ground, or his mouth is full: the pepper waits until he is back.
      if (b.act === "bite" || b.act === "spit") return false;
      const tight = thread(b).act === "tight";
      calm(w, b);
      if (tight) go(thread(b), "tight");
      giveBack(w, b);
      b.x.hits++;
      gotOn(b);
      b.x.ate = 2;
      go(b, "swallow", TIME.swallow);
      say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 1 });
      tell(w, "taste");
      return true;
    },
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    const t = thread(b);
    // While he bites or spits it is too late for this one.
    if (t.act === "out" && !coming(w) && b.act !== "bite" && b.act !== "spit" && hyp(t.pos[0] - x, t.pos[2] - z) < reach) return THREAD_ID;
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  pull(w, id) {
    if (id !== THREAD_ID) return false;
    const b = boss(w);
    calm(w, b);
    giveBack(w, b);
    go(thread(b), "tight");
    tie(w, b);
    tell(w, "thread", thread(b).pos);
    return true;
  },
  // In a lesson the partner waits at the plant.
  across: (w) => (boss(w).x.teach ? behind(boss(w), w.spec.props[boss(w).x.at].pos) : null),
  posOf: (w, id) => (id === BOSS ? boss(w).pos : boss(w).parts![-2 - id].pos),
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
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if ((!UP.has(b.act) && b.act !== "shake") || coming(w)) return null;
    // Not which of two holes it is: that is what the ball of yarn is for.
    if (b.act === "shake" && b.x.fake >= 0) return null;
    // What is new in this round, until he has done it twice. After a dive from everywhere, before that only when it is near.
    // Nobody is called away from a pepper that he could kick at once.
    if (thread(b).act === "out" && w.hints.pull.done < 2 && w.state.prop === null && ((b.x.dived && b.x.calls % 2 === 1) || (!b.x.dived && flatDist(thread(b).pos, active(w).pos) < THREAD.call))) return { hint: "pull", at: thread(b).pos };
    if (wary(w) && !coward(w) && !b.x.wide && !b.x.sweet && b.act !== "shake" && w.hints.candy.done < 2) {
      if (active(w).kind === "sprinkle") return { hint: "candy", at: b.pos };
      if (units(w).some((u) => u.id === w.state.partner && u.kind === "sprinkle")) return { hint: "swap", at: b.pos };
    }
    // The arrow points at a pepper with a free way to the hole where he is, or where he comes up in a moment.
    const i = pepperFor(w, b.x.hole);
    return i < 0 ? null : { hint: "pepper", at: w.spec.props[i].pos };
  },
};
