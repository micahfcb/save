/**
 * Sir Nugget, a crispy knight on a carrot horse, with a fork as his lance. He is very proud of his crust, and it is all he wears.
 * He sneezes, and big crumbs in four shapes fly off him. Each one fits in one of the baking cups: grab it, look for the same hole, throw it in.
 * When all are in, there is nothing left to hold his crust: it falls off, he stands there in his spotted underpants and is ashamed. One kick then.
 * He rolls in new crumbs, and it begins again. After the third time he can be lifted.
 *
 * SIZE. About 3.3 m high on his horse, `pos` is his middle on the ground, `size` 1, 0.5 while he is dizzy and carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   SHOW, in the intro: `ride` 1.2 he gallops in and brakes. `proud` 0.8 fork up. `tickle` 0.7, `choo` 0.7: a star flies off him, and into the cup with the star by itself. `peek` 1.3: he looks at the hole
 *                in his crust, a spot of his underpants shows, and he puts his hand on it. All with `x.demo` 1. After a loss only `rise`, 1.1 s
 *   tickle 0.9   "aah, aah": his nose is up. Then
 *   choo 0.7     the crumbs of this stage fly off him
 *   trot         he rides beside the hero
 *   aim 1.6+     a line on the ground, the horse scratches. Then
 *   charge       along the line with the fork before him, 15 m a second
 *   stuck 1.5    his fork sticks in the ground and he wobbles on it
 *   load 1.6+    from stage 2 on: he bends the fork back with a pea on it, a ring on the ground. The pea lands there at the end
 *   giggle 0.9   a crumb was thrown into the wrong cup
 *   crumble 1    his crust falls off, all at once
 *   bare 7       KICK HERE. He hides behind his hands and shivers
 *   pop 1.2      kicked: he hops up and holds his behind
 *   roll 1.2     he rolls in crumbs, and has his crust again
 *   dizzy        small, he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he rolls in crumbs, and one more has to go in its cup
 *
 * STAGES. 1: star and ring. 2: the dinosaur too, and after each one that fits the cups hop to other places. 3: all four, and the flower looks a lot like the star.
 *
 * PARTS. 0 to 3 the crumbs, 4 to 7 the cups, see nugget-cups.ts. 8 "pea": act none, load, fly 0.7.
 *
 * X
 *   need, done   how many crumbs belong to this stage, and how many are in
 *   gone         0 to 1: how much of his crust is off. It follows `done / need`
 *   held, aim    the crumb in the hands of the played hero, the cup that a throw would go to now. From 1 on, in the order of the shapes
 *   tell         1: the sign shows the right cup
 *   m0           id of the warning, or 0
 *   demo         1 in the show
 *   (own memory: since, who, last, lastAt, next, turn, side, seen, push, took, wrongs, tx, tz, waits, open, and those of aid.ts)
 *
 * EVENTS { type: "boss", what }
 *   rise, brake, proud, tickle, choo, land (a crumb is down), take, lost (he drops it), throw, fits (`pos` the cup), wrong, spit (the cup spits it out), giggle, hop (the cups change places), up (the cups come),
 *   aim, charge, stuck, load, lob, splat (the pea), crumble, bare, pop, roll, woozy, pat (a kick in vain), teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { CUPS, SPOTS } from "../../worlds/lunchbox.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { glide } from "./move.ts";
import { N, SHAPES, bit, cup, cupsX, drop, go, grabs, makeParts, nearest, pulls, send, shuffle, stand, stepCups, type Part, type Tray } from "./nugget-cups.ts";

const R = 1.35;
const SMALL = 0.5;
/** The shapes of each stage. */
export const STAGES = [[0, 1], [0, 1, 2], [0, 1, 2, 3]];
const TIME = { rise: 1.1, ride: 1.2, proud: 0.8, tickle: 0.7, sneeze: 0.9, choo: 0.7, peek: 1.35, stuck: 1.5, giggle: 0.9, crumble: 1, bare: 7, pop: 1.2, roll: 1.2, dizzy: 8, pea: 0.7 };
/** From so far on the left he rides in. */
const RIDE = 11;
const TROT = { speed: 3.6, aside: 6.4, near: 0.6 };
const CHARGE = { speed: 15, w: 2.5, more: 3.2, least: 7, front: -4.2 };
const PEA = { r: 2.3 };
/** After so many seconds with a crumb in his hands the sign shows the right cup, from stage 2 on. */
const THINK = 5;
const LESSON = { longest: 13, near: 1.7, throws: 5 };

const boss = (w: World) => w.state.boss!;
const set = (b: Boss) => b as unknown as Tray;
const pea = (b: Boss) => b.parts![2 * N];
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const says = (w: World) => (what: string, pos: V3) => tell(w, what, pos);
const UP = new Set(["tickle", "choo", "trot", "aim", "charge", "stuck", "load", "giggle", "crumble", "bare", "pop", "roll"]);
/** He can begin something else. */
const CALM = new Set(["trot"]);
/** His crust protects him, and the crumbs lie about. */
const BUSY = new Set(["tickle", "choo", "trot", "aim", "charge", "stuck", "load", "giggle"]);

function face(b: Boss, x: number, z: number, rate = 6): void {
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
const faceHero = (w: World, b: Boss, rate = 6) => face(b, active(w).pos[0], active(w).pos[2], rate);
function calmWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- The crumbs and the cups of a stage

const shapes = (b: Boss) => STAGES[b.stage - 1];
/** The cups of this stage hop up, each at a place by lot. In the first stage they are the two in the middle. */
function setUp(w: World, b: Boss): void {
  const list = shapes(b);
  const slots = list.length === 2 ? [1, 2] : [0, 1, 2, 3];
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(w.rnd() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  if (list.length === 3) slots.splice(slots.indexOf(w.rnd() < 0.5 ? 0 : 3), 1);
  for (let i = 0; i < N; i++) {
    go(bit(set(b), i), "none");
    if (list.includes(i)) stand(cup(set(b), i), slots[list.indexOf(i)]);
    else go(cup(set(b), i), "none");
  }
  b.x.need = list.length;
  b.x.done = b.x.held = b.x.aim = 0;
}
/** Where a crumb may come down: not where the hero stands, and not too far from him. */
function free(w: World, b: Boss, taken: V3[]): V3 {
  const a = active(w).pos;
  let best: V3 = SPOTS[0];
  let most = -Infinity;
  for (const p of SPOTS) {
    if (taken.includes(p)) continue;
    const d = flatDist(p, a);
    const v = -Math.abs(d - 5.5) + w.rnd() * 3 - (flatDist(p, b.pos) < 3 ? 3 : 0);
    if (v <= most) continue;
    most = v;
    best = p;
  }
  return best;
}
function shed(w: World, b: Boss, list: number[]): void {
  const taken: V3[] = [];
  list.forEach((i, k) => {
    const to = free(w, b, taken);
    taken.push(to);
    drop(bit(set(b), i), [b.pos[0], 1.9, b.pos[2]], to, "out", 0.9 + 0.12 * k);
  });
}
function fits(w: World, b: Boss, i: number): void {
  if (b.x.demo) return;
  b.x.done++;
  b.x.wrongs = 0;
  if (b.x.teach && b.x.push === i) b.x.teach = 0;
  gotOn(b);
  calmDown(w);
  if (b.x.done < b.x.need) {
    if (b.stage === 2 && shuffle(set(b), w.rnd)) tell(w, "hop", CUPS[1]);
    return;
  }
  calmWarning(w, b);
  go(pea(b), "none");
  go(b, "crumble", TIME.crumble);
  tell(w, "crumble");
}
function wrong(w: World, b: Boss): void {
  b.x.wrongs++;
  if (!CALM.has(b.act)) return;
  go(b, "giggle", TIME.giggle);
  tell(w, "giggle");
}

// --- What he does

function trot(w: World, b: Boss, first = 1): void {
  go(b, "trot");
  b.x.next = (1.6 + w.tune.bossRest) * first;
}
/** From him through whom he means, and not into the cups. */
function lineAt(w: World, b: Boss): V3 {
  const p = bossPrey(w).pos;
  const h = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]);
  let far = Math.max(CHARGE.least, flatDist(p, b.pos) + CHARGE.more);
  const front = CHARGE.front;
  if (b.pos[2] + dirZ(h) * far < front && dirZ(h) < 0) far = Math.max(3, (front - b.pos[2]) / dirZ(h));
  const to: V3 = [b.pos[0] + dirX(h) * far, 0, b.pos[2] + dirZ(h) * far];
  const l = hyp(to[0], to[2]);
  const most = w.spec.radius - 4;
  if (l > most) {
    to[0] *= most / l;
    to[2] *= most / l;
  }
  return to;
}
function attack(w: World, b: Boss): void {
  b.x.turn++;
  const dur = w.tune.bossWarn + (b.stage === 1 ? 0.3 : 0);
  if (b.stage > 1 && b.x.turn % 2 === 0) {
    const p = bossPrey(w).pos;
    b.x.m0 = warnRing(w, p[0], p[2], PEA.r, dur).id;
    go(b, "load", dur);
    go(pea(b), "load");
    tell(w, "load");
    return;
  }
  const to = lineAt(w, b);
  b.x.m0 = warnLine(w, b.pos, to[0], to[2], CHARGE.w, dur).id;
  go(b, "aim", dur);
  tell(w, "aim");
}
/** The partner takes the nearest crumb and throws it into its cup. The kick is left to the child. */
function lesson(w: World, b: Boss): void {
  // The child was quicker, and the lesson is over: what the partner held lies down again.
  for (let i = 0; i < N; i++) if (bit(set(b), i).act === "brought" && !(b.x.teach && b.x.push === i)) {
    bit(set(b), i).pos[1] = 0;
    go(bit(set(b), i), "lies");
  }
  if (!b.x.teach) {
    if (b.act !== "trot" || !wantsLesson(w, b) || b.x.held) return;
    const u = teacherOf(w)!;
    const i = nearest(set(b), u.pos[0], u.pos[2]);
    if (i < 0) return;
    beginLesson(b);
    b.x.push = i;
    b.x.took = 0;
    tell(w, "teach");
  }
  b.x.took += STEP;
  const p = bit(set(b), b.x.push);
  const u = teacherOf(w);
  const mine = p.act === "brought";
  if (!u || b.x.took > LESSON.longest || (!mine && p.act !== "lies" && p.act !== "fly") || !BUSY.has(b.act)) {
    if (mine) {
      p.pos[1] = 0;
      go(p, "lies");
    }
    b.x.teach = 0;
    return;
  }
  if (p.act === "lies" && flatDist(p.pos, u.pos) < LESSON.near) go(p, "brought");
  if (p.act !== "brought") return;
  p.pos[0] = u.pos[0];
  p.pos[1] = u.pos[1] + 2.1;
  p.pos[2] = u.pos[2];
  const q = cup(set(b), b.x.push);
  // He holds it up before the cup for a moment, so that everybody sees both.
  if (q.act !== "rest" || flatDist(q.pos, u.pos) > LESSON.throws || b.x.took < 1.6) return;
  u.heading = headingOf(q.pos[0] - u.pos[0], q.pos[2] - u.pos[2]);
  send(set(b), b.x.push, b.x.push);
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    faceHero(w, b, 9);
    b.x.gone = 0;
  },
  ride(w, b) {
    // From the side in a bow to his place.
    const p = w.spec.bossStart;
    const k = clamp(b.t / b.dur, 0, 1);
    const e = 1 - (1 - k) ** 2;
    b.pos[0] = p[0] - RIDE * (1 - e);
    b.pos[2] = p[2] - 1.6 * (1 - e);
    if (k < 0.75) b.heading = headingOf(RIDE, 1.6);
    else faceHero(w, b, 12);
    if (k < 1) return;
    go(b, "proud", TIME.proud);
    tell(w, "proud");
  },
  proud(w, b) {
    faceHero(w, b, 10);
    if (b.t < b.dur) return;
    go(b, "tickle", TIME.tickle);
    tell(w, "tickle");
  },
  tickle(w, b) {
    faceHero(w, b);
    if (b.t < b.dur) return;
    go(b, "choo", TIME.choo);
    tell(w, "choo");
    if (b.x.demo) {
      // The first one finds its cup by itself.
      const p = bit(set(b), 0);
      p.pos = [b.pos[0], 1.9, b.pos[2]];
      send(set(b), 0, 0);
      p.dur = 1;
      b.x.need = 3;
      b.x.done = 1;
      return;
    }
    shed(w, b, shapes(b).filter((i) => bit(set(b), i).act === "none"));
  },
  choo(w, b) {
    faceHero(w, b, 3);
    if (b.t < b.dur) return;
    if (b.x.demo) go(b, "peek", TIME.peek);
    else trot(w, b, 1.3);
  },
  peek(w, b) {
    faceHero(w, b, 3);
  },
  trot(w, b) {
    const a = active(w).pos;
    // Beside the hero, on the side where he is already, so he is in the picture and never before the cups.
    const s = b.pos[0] - a[0] >= 0 ? 1 : -1;
    const x = Math.abs(a[0] + s * TROT.aside) > 13 ? a[0] - s * TROT.aside : a[0] + s * TROT.aside;
    const z = Math.max(-1.5, a[2] - 2.4);
    const far = hyp(x - b.pos[0], z - b.pos[2]);
    glide(w, b, x, z, TROT.speed, TROT.near, R);
    if (far > 1.6) face(b, x, z, 5);
    else faceHero(w, b, 4);
    if (b.x.teach || waitsForHim(w, b)) return;
    // Nobody is attacked who has just now lifted something.
    if (b.t >= b.x.next && !(b.x.held && b.x.since < 1)) attack(w, b);
  },
  aim(w, b) {
    const d = findWarning(w, b.x.m0);
    if (d?.shape.kind === "line") {
      if (d.dur - d.t > w.tune.commit + 0.2) {
        const to = lineAt(w, b);
        d.shape.to[0] = to[0];
        d.shape.to[2] = to[2];
      }
      b.x.tx = d.shape.to[0];
      b.x.tz = d.shape.to[2];
    }
    face(b, b.x.tx, b.x.tz, 9);
    if (b.t < b.dur) return;
    b.heading = headingOf(b.x.tx - b.pos[0], b.x.tz - b.pos[2]);
    go(b, "charge", hyp(b.x.tx - b.pos[0], b.x.tz - b.pos[2]) / CHARGE.speed);
    tell(w, "charge");
  },
  charge(w, b) {
    const x = b.pos[0];
    const z = b.pos[2];
    b.pos[0] += dirX(b.heading) * CHARGE.speed * STEP;
    b.pos[2] += dirZ(b.heading) * CHARGE.speed * STEP;
    const d = findWarning(w, b.x.m0);
    if (d) for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2]) && distToLine(u.pos[0], u.pos[2], x, z, b.pos[0] + dirX(b.heading) * 1.4, b.pos[2] + dirZ(b.heading) * 1.4) < CHARGE.w / 2) hitHero(w, u, "fork");
    if (b.t < b.dur) return;
    calmWarning(w, b);
    pushOut(w.ground, b.pos, R);
    go(b, "stuck", TIME.stuck);
    tell(w, "stuck");
  },
  stuck(w, b) {
    if (b.t >= b.dur) trot(w, b);
  },
  load(w, b) {
    const d = findWarning(w, b.x.m0);
    const p = pea(b);
    if (d) {
      if (d.dur - d.t > Math.max(TIME.pea + 0.1, w.tune.commit + 0.2)) {
        const a = bossPrey(w).pos;
        d.pos[0] = a[0];
        d.pos[2] = a[2];
      }
      face(b, d.pos[0], d.pos[2], 7);
      if (p.act === "load" && d.dur - d.t <= TIME.pea) {
        go(p, "fly", TIME.pea);
        tell(w, "lob");
      }
      const k = p.act === "fly" ? clamp(p.t / p.dur, 0, 1) : 0;
      p.pos[0] = b.pos[0] + (d.pos[0] - b.pos[0]) * k;
      p.pos[1] = 3.4 * (1 - k * k) + Math.sin(k * Math.PI) * 2.6;
      p.pos[2] = b.pos[2] + (d.pos[2] - b.pos[2]) * k;
    }
    if (b.t < b.dur) return;
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "pea");
      tell(w, "splat", d.pos);
    }
    calmWarning(w, b);
    go(p, "none");
    trot(w, b);
  },
  giggle(w, b) {
    faceHero(w, b);
    if (b.t >= b.dur) trot(w, b, 0.8);
  },
  crumble(w, b) {
    faceHero(w, b, 4);
    if (b.t < b.dur) return;
    go(b, "bare", TIME.bare + 1.5 * Math.min(2, b.x.shows) + w.tune.dizzyMore);
    b.x.waits = 0;
    tell(w, "bare");
  },
  bare(w, b) {
    faceHero(w, b, 3);
    stagger(w, b, 1.5, R);
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t >= b.dur) again(w, b);
  },
  pop(w, b) {
    b.pos[1] = Math.max(0, Math.sin(clamp(b.t / 0.7, 0, 1) * Math.PI)) * 2.2;
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    if (b.stage === 3) {
      go(b, "dizzy", TIME.dizzy + 1.5 * Math.min(2, b.x.shows) + w.tune.dizzyMore);
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "woozy");
      return;
    }
    b.stage++;
    go(b, "roll", TIME.roll);
    tell(w, "roll");
    setUp(w, b);
    tell(w, "up", CUPS[1]);
  },
  roll(w, b) {
    if (b.t < b.dur) return;
    go(b, "tickle", TIME.sneeze);
    tell(w, "tickle");
  },
  dizzy(w, b) {
    stagger(w, b, 1.6, 1);
    if (b.t >= b.dur) again(w, b);
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** Nobody has kicked or lifted him: he has his crust again, and one crumb comes out of its cup once more. Two for whoever only hammers. */
function again(w: World, b: Boss): void {
  const list = shapes(b);
  const first = Math.floor(w.rnd() * list.length);
  const n = hammers(b) ? 2 : 1;
  for (let k = 0; k < n; k++) {
    const i = list[(first + k) % list.length];
    go(cup(set(b), i), "rest");
    go(bit(set(b), i), "none");
  }
  b.x.done = b.x.need - n;
  go(b, "roll", TIME.roll);
  tell(w, "roll");
}
function kicked(w: World, b: Boss): void {
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  gotOn(b);
  go(b, "pop", TIME.pop);
  tell(w, "pop");
}

const him = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = [];

export const nugget: BossRules = {
  progress: ["fits", "take"],
  intro: TIME.ride + TIME.proud + TIME.tickle + TIME.choo + TIME.peek,
  create(w, stage) {
    const p = w.spec.bossStart;
    const brief = !!w.state.brief;
    const parts = [...makeParts(), { id: "pea", pos: [0, 0, 0] as V3, heading: 0, act: "none", t: 0, dur: 0 }];
    // For the show the first two cups are there. He stops before the ring, and the star flies past him into the other one.
    if (!brief) [0, 1].forEach((i) => stand(parts[N + i] as Part, 2 - i));
    return {
      id: "nugget", pos: brief ? at(p) : [p[0] - RIDE, 0, p[2] - 1.6], vel: [0, 0, 0], heading: brief ? Math.PI : headingOf(1, 0), stage, act: brief ? "rise" : "ride", t: 0, dur: brief ? TIME.rise : TIME.ride, size: 1, solid: 0, parts,
      x: { need: STAGES[stage - 1].length, done: 0, gone: 0, tell: 0, m0: 0, demo: brief ? 0 : 1, next: 0, turn: 0, side: 1, seen: 0, push: 0, took: 0, wrongs: 0, tx: 0, tz: 0, waits: 0, open: 0, ...cupsX(), ...aidX() },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.gone = 0;
    b.pos[1] = 0;
    b.size = 1;
    calmWarning(w, b);
    setUp(w, b);
    go(b, "tickle", TIME.sneeze);
    b.x.open = 1;
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    if (b.act === "ride" && b.t >= b.dur * 0.75 && b.t - STEP < b.dur * 0.75) tell(w, "brake");
    if (b.x.open && w.state.phase === "boss") {
      b.x.open = 0;
      tell(w, "up", CUPS[1]);
      tell(w, "tickle");
    }
    stepAid(w, b);
    pea(b).t += STEP;
    if (w.state.phase === "boss") lesson(w, b);
    ACTS[b.act](w, b);
    stepCups(w, set(b), says(w), (i) => fits(w, b, i), () => wrong(w, b));
    b.x.tell = b.stage === 1 || b.x.wrongs > 0 || b.x.since > THINK || b.x.vain > 20 ? 1 : 0;
    const off = b.act === "roll" ? 1 - clamp(b.t / b.dur, 0, 1) : ["crumble", "bare", "pop", "dizzy", "carried", "flying", "jailed"].includes(b.act) ? 1 : b.x.done / Math.max(1, b.x.need) * 0.8;
    b.x.gone += clamp(off - b.x.gone, -STEP * 1.5, STEP * 2.5);
    const small = b.act === "dizzy" || b.act === "carried" || b.act === "flying";
    if (b.act !== "jailed") b.size += ((small ? SMALL : 1) - b.size) * Math.min(1, STEP * (small ? 9 : 6));
    b.solid = b.act === "bare" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (w.state.phase !== "boss" || !UP.has(b.act)) return some;
    him.x = b.pos[0];
    him.z = b.pos[2];
    him.r = R;
    him.sure = b.act === "bare";
    some.push(him);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!UP.has(b.act) || b.act === "charge") return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.seen === w.kick.id || w.state.phase !== "boss" || !UP.has(b.act) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "bare") {
      kicked(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.act !== "bare" || w.state.phase !== "boss" || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    kicked(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (w.state.phase !== "boss" || !BUSY.has(b.act)) return null;
    return grabs(set(b), x, z, reach);
  },
  pull(w, id) {
    if (id === BOSS) return false;
    pulls(w, set(boss(w)), id, says(w));
    return true;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : boss(w).parts![-2 - id].pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** Nobody stands before the cup that he looks for. */
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (b.x.held) for (const i of shapes(b)) if (cup(set(b), i).act === "rest") shown.push(cup(set(b), i).pos);
    return shown;
  },
  across(w) {
    const b = boss(w);
    if (!b.x.teach) return null;
    const p = bit(set(b), b.x.push);
    if (p.act === "lies") return p.pos;
    const q = cup(set(b), b.x.push).pos;
    return p.act === "brought" ? [q[0] * 0.9, 0, q[2] + 3.6] : null;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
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
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "bare") return { hint: "kick", at: b.pos, first: true };
    if (!BUSY.has(b.act)) return null;
    // While he shows it the sign goes along.
    if (b.x.teach) return { hint: bit(set(b), b.x.push).act === "lies" ? `take-${SHAPES[b.x.push]}` : `into-${SHAPES[b.x.push]}`, at: bit(set(b), b.x.push).act === "lies" ? bit(set(b), b.x.push).pos : cup(set(b), b.x.push).pos };
    if (b.x.held) {
      const i = b.x.held - 1;
      return b.x.tell ? { hint: `into-${SHAPES[i]}`, at: cup(set(b), i).pos } : { hint: "which", at: null };
    }
    const a = active(w).pos;
    const i = nearest(set(b), a[0], a[2]);
    return i < 0 ? null : { hint: `take-${SHAPES[i]}`, at: bit(set(b), i).pos };
  },
};
