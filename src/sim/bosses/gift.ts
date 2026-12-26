/**
 * Grumpy Gift. A present that nobody has opened. He hides among presents that look like him, and they dance and change places. Whoever has kept an eye on him
 * kicks the right one: a layer of paper flies off. He has three.
 *
 * SIZE. About 2.3 m high with his legs, `pos` is the middle on the ground. Size 1, 0.94, 0.88 with each layer less, and 0.5 while he is carried.
 * While he is in a box (acts shut to guess) `pos` is the middle of all boxes, so that neither the camera nor a shade gives him away. He is in `parts[x.home]`.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.4    he tramps in (intro).
 *   THE SHOW, in the intro: call, shut, dance, guess with `x.demo` 1. Three boxes, two changes, the partner stays beside the right one, he giggles, she kicks: found
 *   still        he looks at the hero, arms crossed
 *   crouch       a ring below somebody of the five (warning). leap 0.7: he jumps there, and lands when the warning ends. land 0.7
 *   walk         to the middle of the row
 *   call 0.9     he whistles, and the other boxes fall down around him
 *   shut 1       he pulls his legs in and the lid down. WATCH HIM
 *   dance        the boxes change places. `x.move` 1: two change along the ground, 2: one jumps over the other, 3: he himself jumps over into another box, in full view (`x.from`, `x.to`: parts, `x.k` 0 to 1)
 *   guess        all stand still. KICK THE RIGHT ONE. The longer it takes, the more he gives himself away: `x.clue` 1 he giggles and the box shakes, 2 he peeps out below the lid, 3 the lid is open
 *   fooled       a wrong one: `parts[x.wrong]` is open, a spring with a snowball aims at the hero (warning) and throws it. Meanwhile he looks out of the right one and laughs. Then once more, with less changes
 *   bored 1      nobody has chosen. He climbs out, and it begins again
 *   found 1.5    the right one: he flies up, and a layer of paper goes to bits. `x.left` counts without it already
 *   dizzy        no layer is left: he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he shuts the lid once more
 *
 * STAGES. 1: three boxes. 2: four, and some jump over others. 3: five, and once he changes his box.
 * HELP. Each try in vain: slower, and one change less. After about 40 s in vain a lesson (aid.ts): the partner stays beside the right box all the time, the sign too, and only that one is marked.
 *
 * PARTS (boss.parts). Five times "box": pos with its height in the air, heading, act: none, fall 0.6, sit, giggle 0.7, open (the wrong one), burst 0.6 (they go to bits when he is found).
 *
 * X
 *   left     layers of paper, 3 to 0
 *   home     the box that he is in
 *   n        so many boxes
 *   turn     the row lies across this heading
 *   moves    changes that are left in this dance
 *   tx, tz   where he looks
 *   wrong    the box that was kicked in vain, or -1. throws: 1 when the snowball is gone
 *   snowx, snowz   the snowball rolls: its place, and `snow` 0 to 1 how far. 0: there is none
 *   m0       id of the warning, or 0
 *   tries    so often in vain at this layer
 *   demo     1 in the show
 *   and those of aid.ts: vain, mash, shows, due, teach
 *
 * EVENTS { type: "boss", what }
 *   rise, call, drop (a box lands, `pos`), shut, swap (a change begins, `pos`), hop (one jumps over the other), house (he changes his box), ready (they stand), giggle, peep, wrong, throw, snow (it lands), haha,
 *   found, rip, wake, leap, land, bored, pat (a ball in vain), full (he can be lifted), end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { pushOut } from "../ground.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number] & { slot: number };

export const BOXES = 5;
/** Half a box, and as a wall. */
const R = 1.05;
const SMALL = 0.5;
const TIME = { enter: 1.4, call: 0.9, shut: 1, leap: 0.7, land: 0.7, bored: 1, found: 1.5, fall: 0.6, giggle: 0.7, burst: 0.6, haha: 0.9, roll: 0.35 };
/** The show, all in all 6 s. tell: he giggles, and then she kicks. */
const SHOW = { call: 0.7, shut: 0.6, change: 0.72, changes: 2, tell: 0.65, found: 1, hello: 0.2 };
/** By layer. gap: from box to box. deep: every second one stands so much farther back. change: seconds for one change. over: how often one jumps over the other instead. house: he changes his box once. */
const ROUNDS = [
  { boxes: 3, gap: 3.5, deep: 0, changes: 3, change: 1.15, over: 0, house: false },
  { boxes: 4, gap: 3, deep: 1.7, changes: 4, change: 1.05, over: 0.5, house: false },
  { boxes: 5, gap: 2.7, deep: 2.2, changes: 4, change: 0.98, over: 0.3, house: true },
];
/** Between two changes. `slower`: each try in vain. least: so many changes at least. */
const DANCE = { rest: 0.16, slower: 0.14, least: 2, house: 1.5, high: 3.6, hop: 0.45, bow: 1.7 };
/** Seconds after which he gives himself away a little more, and until he is bored. */
const CLUES = [3, 6, 9.5];
const BORED = 17;
/** The row stands so far before the hero, and its middle so near to the middle of the globe. */
const PLACE = { ahead: 9, off: 3 };
const LEAP = { r: 2.5, high: 5 };
const SNOW = { w: 1.9, far: 15 };
const WALK = 8;
const STAGGER = 1.8;

const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts as Part[];
const round = (b: Boss) => ROUNDS[clamp(3 - b.x.left, 0, 2)];
const home = (b: Boss) => parts(b)[b.x.home];
/** He is in one of the boxes, and only `parts` knows where. */
const INSIDE = new Set(["dance", "guess", "fooled"]);
/** He stands there with his legs, and a ball bounces off the paper. */
const OUT = new Set(["still", "crouch", "land", "walk", "call", "shut", "bored"]);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const now = (b: { t: number }, t: number) => b.t >= t && b.t - STEP < t;
function look(b: Boss, x: number, z: number, rate: number): void {
  b.x.tx = x;
  b.x.tz = z;
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
function lookAtHero(w: World, b: Boss): void {
  const p = active(w).pos;
  look(b, p[0], p[2], 6);
}

// --- The boxes

/** Where box number `slot` of the row stands. */
const place = { x: 0, z: 0 };
function slotAt(b: Boss, slot: number): typeof place {
  const r = b.x.demo ? ROUNDS[0] : round(b);
  const side = (slot - (b.x.n - 1) / 2) * r.gap;
  const back = r.deep * (slot % 2 ? 0.5 : -0.5);
  const h = b.x.turn;
  place.x = b.x.midx + Math.cos(h) * side + dirX(h) * back;
  place.z = b.x.midz + Math.sin(h) * side + dirZ(h) * back;
  return place;
}
/** The next row: before the hero as the camera looks, and near the middle. */
function lay(w: World, b: Boss): void {
  const a = active(w).pos;
  b.x.turn = w.camera;
  let x = a[0] + dirX(w.camera) * PLACE.ahead;
  let z = a[2] + dirZ(w.camera) * PLACE.ahead;
  const k = Math.min(1, PLACE.off / (hyp(x, z) || 1));
  x *= k;
  z *= k;
  // He looks away from the middle: then the row lies between him and the middle all the same, and the camera comes round.
  if (hyp(x - a[0], z - a[2]) > 3 && (x - a[0]) * dirX(w.camera) + (z - a[2]) * dirZ(w.camera) < 2) b.x.turn = headingOf(x - a[0], z - a[2]);
  b.x.midx = x;
  b.x.midz = z;
  b.x.n = round(b).boxes;
  b.x.moves = 0;
  b.x.wrong = -1;
  parts(b).forEach((p, i) => {
    p.slot = i;
    go(p, "none");
  });
  // He is any one of them.
  b.x.home = Math.floor(w.rnd() * b.x.n);
}
function clear(b: Boss): void {
  for (const p of parts(b)) go(p, "none");
  b.x.move = 0;
}
/** The row turns its front to the hero. */
const face = (b: Boss) => b.x.turn + Math.PI;
function dropBoxes(b: Boss): void {
  parts(b).forEach((p, i) => {
    if (i >= b.x.n) return;
    const s = slotAt(b, p.slot);
    p.pos[0] = s.x;
    p.pos[1] = 0;
    p.pos[2] = s.z;
    p.heading = face(b);
    if (i !== b.x.home) go(p, "fall", TIME.fall);
  });
}
const changeTime = (w: World, b: Boss) => (b.x.demo ? SHOW.change : round(b).change * (1 + DANCE.slower * Math.min(3, b.x.tries) + 0.2 * Math.max(0, w.tune.ease)));
function beginDance(b: Boss): void {
  b.x.moves = b.x.demo ? SHOW.changes : Math.max(DANCE.least, round(b).changes - b.x.tries);
  b.x.moved = 0;
  b.x.move = 0;
  // In the middle of the dance, never at its end.
  b.x.house = !b.x.demo && round(b).house && b.x.tries < 2 ? b.x.moves - 1 : -1;
  go(b, "dance");
}
/** Who changes with whom. He is always one of the two in the first one, and in two of three later. */
function nextMove(w: World, b: Boss): void {
  const n = b.x.n;
  if (b.x.moves === b.x.house) {
    b.x.house = -1;
    b.x.move = 3;
    b.x.from = b.x.home;
    b.x.to = (b.x.home + 1 + Math.floor(w.rnd() * (n - 1))) % n;
    b.x.time = DANCE.house;
    tell(w, "house", home(b).pos);
  } else {
    const all = parts(b).slice(0, n);
    const mine = b.x.moved === 0 || w.rnd() < 0.67;
    const one = mine ? b.x.home : Math.floor(w.rnd() * n);
    // Never farther than two places, so that the eye can follow.
    const others = all.map((_, i) => i).filter((i) => i !== one && Math.abs(all[i].slot - all[one].slot) <= 2 && !(i === b.x.to && one === b.x.from) && !(i === b.x.from && one === b.x.to));
    const two = others.length ? w.rnd.pick(others) : (one + 1) % n;
    b.x.move = !b.x.demo && w.rnd() < round(b).over ? 2 : 1;
    b.x.from = one;
    b.x.to = two;
    b.x.time = changeTime(w, b) * (b.x.move === 2 ? 1.1 : 1);
    tell(w, b.x.move === 2 ? "hop" : "swap", all[one].pos);
  }
  b.x.k = 0;
  b.x.moved++;
}
const smooth = (k: number) => k * k * (3 - 2 * k);
/** Both on their way: along the ground one goes before and one behind, or one jumps high over the other. */
function change(b: Boss): void {
  const p = parts(b)[b.x.from];
  const q = parts(b)[b.x.to];
  const s = smooth(b.x.k);
  const a = slotAt(b, p.slot);
  const ax = a.x;
  const az = a.z;
  const c = slotAt(b, q.slot);
  const cx = c.x;
  const cz = c.z;
  const over = b.x.move === 2;
  const bow = over ? 0 : Math.sin(Math.PI * s) * DANCE.bow;
  const fx = dirX(b.x.turn) * bow;
  const fz = dirZ(b.x.turn) * bow;
  // Three small hops on the way.
  const hop = Math.abs(Math.sin(Math.PI * 3 * b.x.k)) * DANCE.hop;
  p.pos[0] = ax + (cx - ax) * s - fx;
  p.pos[2] = az + (cz - az) * s - fz;
  p.pos[1] = over ? Math.sin(Math.PI * b.x.k) * DANCE.high : hop;
  q.pos[0] = cx + (ax - cx) * s + fx;
  q.pos[2] = cz + (az - cz) * s + fz;
  q.pos[1] = over ? 0 : hop;
  if (b.x.k < 1) return;
  const slot = p.slot;
  p.slot = q.slot;
  q.slot = slot;
  p.pos[1] = q.pos[1] = 0;
}

// --- What he does

function drop(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function rest(w: World, b: Boss, dur: number): void {
  clear(b);
  go(b, "still", dur);
}
/** The lesson begins: she stands beside the right one now. */
function teach(w: World, b: Boss): void {
  if (!b.x.demo && wantsLesson(w, b)) beginLesson(b);
}
/** The right one was kicked. */
function found(w: World, b: Boss): void {
  const p = home(b);
  b.pos[0] = p.pos[0];
  b.pos[2] = p.pos[2];
  b.heading = p.heading;
  drop(w, b);
  parts(b).forEach((q, i) => {
    if (i < b.x.n && i !== b.x.home) go(q, "burst", TIME.burst);
    else go(q, "none");
  });
  b.x.move = b.x.clue = 0;
  b.x.wrong = -1;
  tell(w, "found");
  if (b.x.demo) {
    go(b, "found", SHOW.found);
    return;
  }
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  b.x.left--;
  b.x.tries = 0;
  gotOn(b);
  tell(w, "rip");
  go(b, "found", TIME.found);
}
/** A wrong one: the snowball in it looks for the hero. */
function wrong(w: World, b: Boss, i: number): void {
  const p = parts(b)[i];
  b.x.wrong = i;
  b.x.snow = 0;
  b.x.throws = 0;
  b.x.clue = 0;
  b.x.tries++;
  go(p, "open");
  const dur = Math.max(1.5, w.tune.bossWarn);
  const a = active(w);
  b.x.m0 = warnLine(w, p.pos, a.pos[0], a.pos[2], SNOW.w, dur).id;
  aim(w, b);
  go(b, "fooled", dur + TIME.roll + TIME.haha);
  tell(w, "wrong", p.pos);
}
function aim(w: World, b: Boss): void {
  const d = findWarning(w, b.x.m0);
  const p = parts(b)[b.x.wrong];
  if (d?.shape.kind !== "line") return;
  const a = active(w).pos;
  const h = headingOf(a[0] - p.pos[0], a[2] - p.pos[2]);
  p.heading = turnTo(p.heading, h, 7 * STEP);
  const far = clamp(flatDist(a, p.pos) + 2.5, 5, SNOW.far);
  d.pos[0] = p.pos[0] + dirX(p.heading) * R;
  d.pos[2] = p.pos[2] + dirZ(p.heading) * R;
  d.shape.to[0] = p.pos[0] + dirX(p.heading) * far;
  d.shape.to[2] = p.pos[2] + dirZ(p.heading) * far;
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    lay(w, b);
    b.x.n = 3;
    b.x.turn = headingOf(-b.pos[0], -b.pos[2]) + Math.PI;
    b.x.midx = b.pos[0];
    b.x.midz = b.pos[2];
    b.x.home = 1;
    dropBoxes(b);
    go(b, "call", SHOW.call);
    tell(w, "call");
  },
  still(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur || w.state.phase !== "boss") return;
    const p = bossPrey(w);
    b.x.m0 = warnRing(w, p.pos[0], p.pos[2], LEAP.r, w.tune.bossWarn).id;
    b.x.prey = p.id;
    go(b, "crouch", w.tune.bossWarn - TIME.leap);
  },
  crouch(w, b) {
    const d = findWarning(w, b.x.m0)!;
    const p = w.byId.get(b.x.prey);
    // The ring goes along with him, and stops in time.
    if (p && d.dur - d.t > w.tune.commit + 0.2) {
      const dx = p.pos[0] - d.pos[0];
      const dz = p.pos[2] - d.pos[2];
      const l = hyp(dx, dz);
      const s = Math.min(l, 5 * STEP);
      if (l > 1e-6) {
        d.pos[0] += (dx / l) * s;
        d.pos[2] += (dz / l) * s;
      }
      pushOut(w.ground, d.pos, R);
    }
    look(b, d.pos[0], d.pos[2], 10);
    if (b.t < b.dur) return;
    b.x.fromx = b.pos[0];
    b.x.fromz = b.pos[2];
    go(b, "leap", TIME.leap);
    tell(w, "leap");
  },
  leap(w, b) {
    const d = findWarning(w, b.x.m0)!;
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fromx + (d.pos[0] - b.x.fromx) * k;
    b.pos[2] = b.x.fromz + (d.pos[2] - b.x.fromz) * k;
    b.pos[1] = 4 * LEAP.high * k * (1 - k);
    if (d.t < d.dur && k < 1) return;
    b.pos[1] = 0;
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "gift");
    drop(w, b);
    tell(w, "land");
    go(b, "land", TIME.land);
  },
  land(w, b) {
    if (b.t < b.dur) return;
    lay(w, b);
    go(b, "walk");
  },
  walk(w, b) {
    const s = slotAt(b, parts(b)[b.x.home].slot);
    const dx = s.x - b.pos[0];
    const dz = s.z - b.pos[2];
    const d = hyp(dx, dz);
    const go1 = Math.min(d, WALK * STEP);
    if (d > 1e-6) {
      b.pos[0] += (dx / d) * go1;
      b.pos[2] += (dz / d) * go1;
      look(b, s.x, s.z, 12);
    }
    if (d - go1 > 0.02) return;
    dropBoxes(b);
    go(b, "call", TIME.call);
    tell(w, "call");
  },
  call(w, b) {
    b.heading = turnTo(b.heading, face(b), 9 * STEP);
    b.x.tx = b.pos[0] + dirX(face(b)) * 6;
    b.x.tz = b.pos[2] + dirZ(face(b)) * 6;
    if (b.t < b.dur) return;
    go(b, "shut", b.x.demo ? SHOW.shut : TIME.shut);
    tell(w, "shut");
  },
  shut(w, b) {
    b.heading = turnTo(b.heading, face(b), 9 * STEP);
    teach(w, b);
    if (b.t < b.dur) return;
    go(home(b), "sit");
    home(b).heading = face(b);
    b.pos[0] = b.x.midx;
    b.pos[2] = b.x.midz;
    beginDance(b);
  },
  dance(w, b) {
    teach(w, b);
    if (b.x.move) {
      b.x.k = Math.min(1, b.x.k + STEP / b.x.time);
      if (b.x.move < 3) change(b);
      if (b.x.k < 1) return;
      if (b.x.move === 3) b.x.home = b.x.to;
      b.x.move = 0;
      b.t = 0;
      return;
    }
    if (b.t < DANCE.rest) return;
    // Whoever only hammers the button makes them dance on.
    if (b.x.moves <= 0 && !b.x.demo && hammers(b)) b.x.moves = 1;
    if (b.x.moves > 0) {
      nextMove(w, b);
      b.x.moves--;
      return;
    }
    b.x.clue = 0;
    go(b, "guess", BORED);
    tell(w, "ready");
  },
  guess(w, b) {
    const p = home(b);
    if (b.x.demo) {
      if (now(b, STEP)) giggle(w, b);
      if (b.t < SHOW.tell) return;
      const u = partnerOf(w);
      if (u) {
        u.heading = headingOf(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]);
        setAct(u, "kick", 0.3);
      }
      found(w, b);
      return;
    }
    teach(w, b);
    if (hammers(b)) {
      b.x.moves = 2;
      go(b, "dance");
      tell(w, "haha", p.pos);
      return;
    }
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss") b.t -= STEP;
    const k = b.x.teach ? 3 : CLUES.filter((c) => b.t > c * (b.x.tries > 1 ? 0.6 : 1)).length;
    if (k > b.x.clue) {
      b.x.clue = k;
      if (k > 1) tell(w, "peep", p.pos);
      giggle(w, b);
    } else if (k && p.act === "sit" && p.t > 1.5) giggle(w, b);
    if (b.t < b.dur) return;
    b.pos[0] = p.pos[0];
    b.pos[2] = p.pos[2];
    b.heading = p.heading;
    b.x.tries++;
    b.x.teach = b.x.clue = 0;
    parts(b).forEach((q, i) => go(q, i < b.x.n && i !== b.x.home ? "burst" : "none", TIME.burst));
    go(b, "bored", TIME.bored);
    tell(w, "bored");
  },
  fooled(w, b) {
    const p = parts(b)[b.x.wrong];
    const d = findWarning(w, b.x.m0);
    if (d) {
      if (d.dur - d.t > w.tune.commit) aim(w, b);
      if (now(b, 0.5)) tell(w, "haha", home(b).pos);
      if (d.t < d.dur) return;
      if (d.shape.kind === "line") for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "snowball");
      b.x.gone = d.shape.kind === "line" ? flatDist(d.pos, d.shape.to) : 8;
      drop(w, b);
      b.x.throws = 1;
      tell(w, "throw", p.pos);
    }
    if (b.x.throws === 1) {
      b.x.snow = Math.min(1, b.x.snow + STEP / TIME.roll);
      b.x.snowx = p.pos[0] + dirX(p.heading) * (R + b.x.gone * b.x.snow);
      b.x.snowz = p.pos[2] + dirZ(p.heading) * (R + b.x.gone * b.x.snow);
      if (b.x.snow >= 1) {
        b.x.throws = 2;
        b.x.snow = 0;
        tell(w, "snow", [b.x.snowx, 0, b.x.snowz]);
      }
    }
    if (b.t < b.dur) return;
    go(p, "sit");
    p.heading = face(b);
    b.x.wrong = -1;
    beginDance(b);
  },
  bored(w, b) {
    if (b.t >= b.dur) rest(w, b, w.tune.bossRest * 0.6);
  },
  found(w, b) {
    if (b.x.demo) {
      if (b.t >= b.dur) go(b, "still", 9);
      return;
    }
    if (b.t < b.dur) return;
    if (b.x.left > 0) {
      b.stage = 4 - b.x.left;
      rest(w, b, w.tune.bossRest);
      return;
    }
    clear(b);
    go(b, "dizzy", 7 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, STAGGER, R);
    if (b.t < b.dur) return;
    // He has found one more sheet of paper.
    b.x.left = 1;
    b.x.tries = 1;
    tell(w, "wake");
    rest(w, b, 1);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
function giggle(w: World, b: Boss): void {
  go(home(b), "giggle", TIME.giggle);
  tell(w, "giggle", home(b).pos);
}
/** Which box does this ball or this bomb mean? */
function boxAt(b: Boss, hit: (p: Part) => number, reach: number): number {
  let best = reach;
  let found = -1;
  parts(b).slice(0, b.x.n).forEach((p, i) => {
    if (p.act === "none" || p.pos[1] > 1.6) return;
    const d = hit(p);
    if (d >= best) return;
    best = d;
    found = i;
  });
  return found;
}
const choose = (w: World, b: Boss, i: number) => (i === b.x.home ? found(w, b) : wrong(w, b, i));

const own = makeSpot(BOSS);
own.sure = false;
const spotsOf = Array.from({ length: BOXES }, (_, i): Spot => ({ ...makeSpot(-2 - i), pick: true }));
const some: Spot[] = [];
const body = makeBulk(0, R);
const walls = Array.from({ length: BOXES }, () => makeBulk(0, R));
const solid: Bulk[] = [];
const shown: V3[] = [];

export const gift: BossRules = {
  intro: TIME.enter + SHOW.call + SHOW.shut + (SHOW.change + DANCE.rest) * SHOW.changes + DANCE.rest + SHOW.tell + SHOW.found + SHOW.hello,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    return {
      id: "gift", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1 - (stage - 1) * 0.06, solid: 0,
      parts: Array.from({ length: BOXES }, (_, i): Part => ({ id: "box", pos: [p[0], 0, p[2]], heading: 0, act: "none", t: 0, dur: 0, slot: i })),
      x: {
        left: 4 - stage, home: 0, n: 0, turn: 0, midx: p[0], midz: p[2], moves: 0, moved: 0, move: 0, from: 0, to: 0, k: 0, time: 1, house: -1, clue: 0, tx: a.pos[0], tz: a.pos[2], wrong: -1, throws: 0,
        snow: 0, snowx: 0, snowz: 0, gone: 0, m0: 0, prey: 0, fromx: 0, fromz: 0, tries: 0, demo: 0, seen: 0, ...aidX(),
      },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    rest(w, b, 0.6);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    for (const p of parts(b)) {
      p.t += STEP;
      if (p.act === "fall" && p.t >= p.dur) {
        go(p, "sit");
        tell(w, "drop", p.pos);
      } else if (p.act === "giggle" && p.t >= p.dur) go(p, "sit");
      else if (p.act === "burst" && p.t >= p.dur) go(p, "none");
    }
    ACTS[b.act](w, b);
    const full = 1 - (3 - Math.max(1, b.x.left)) * 0.06;
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed") b.size += clamp(full - b.size, -STEP, STEP);
    b.solid = b.act === "dizzy" || b.act === "guess" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.act === "guess" && !b.x.demo) {
      for (let i = 0; i < b.x.n; i++) {
        const s = spotsOf[i];
        s.x = parts(b)[i].pos[0];
        s.z = parts(b)[i].pos[2];
        s.r = R;
        // In a lesson, and when he has opened the lid, only the right one gets the mark.
        s.sure = b.x.clue < 3 || i === b.x.home;
        if (s.sure) some.push(s);
      }
    } else if (OUT.has(b.act) && !b.x.demo) {
      own.x = b.pos[0];
      own.z = b.pos[2];
      own.r = R;
      some.push(own);
    }
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (OUT.has(b.act)) {
      body.x = b.pos[0];
      body.z = b.pos[2];
      solid.push(body);
    }
    for (let i = 0; i < b.x.n; i++) {
      const p = parts(b)[i];
      if (p.act === "none" || p.act === "burst" || p.pos[1] > 1.6 || (p.act === "fall" && p.t < p.dur * 0.6)) continue;
      walls[i].x = p.pos[0];
      walls[i].z = p.pos[2];
      solid.push(walls[i]);
    }
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.seen === w.kick.id || b.x.demo) return null;
    let pos: V3 = b.pos;
    if (INSIDE.has(b.act)) {
      // The marked one is the one he gets: the ball may brush past its neighbour.
      const meant = b.act === "guess" && w.kick.at <= -2 ? parts(b)[-2 - w.kick.at] : null;
      const i = boxAt(b, (p) => (meant && p !== meant ? Infinity : distToLine(p.pos[0], p.pos[2], x, z, tx, tz)), R + BALL.r);
      if (i < 0) return null;
      b.x.seen = w.kick.id;
      if (b.act === "guess") {
        choose(w, b, i);
        return "hit";
      }
      pos = parts(b)[i].pos;
    } else if (!OUT.has(b.act) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat", pos);
    return "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    if (b.act !== "guess" || b.x.demo) return false;
    const i = aimed !== undefined && aimed <= -2 ? -2 - aimed : boxAt(b, (p) => hyp(p.pos[0] - x, p.pos[2] - z), r + R * 0.5);
    if (i < 0 || i >= b.x.n) return false;
    choose(w, b, i);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w, id) => (id <= -2 ? parts(boss(w))[-2 - id].pos : boss(w).pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** The friends never stand before the boxes. */
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (INSIDE.has(b.act) || b.act === "call" || b.act === "shut") for (let i = 0; i < b.x.n; i++) shown.push(parts(b)[i].pos);
    return shown;
  },
  /** In the show and in a lesson the partner stays beside the right one, behind it as the hero sees it. */
  across(w, u) {
    const b = boss(w);
    if (!INSIDE.has(b.act) || b.act === "fooled" || (!b.x.demo && !b.x.teach) || (b.x.teach && teacherOf(w) !== u)) return null;
    const p = home(b).pos;
    beside[0] = p[0] - dirX(b.x.turn) * 0.4 + Math.cos(b.x.turn) * 1.9;
    beside[2] = p[2] - dirZ(b.x.turn) * 0.4 + Math.sin(b.x.turn) * 1.9;
    return beside;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 0.88;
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
    if (b.x.demo) return null;
    // He pulls the lid down: here he is.
    if (b.act === "shut") return { hint: "watch", at: b.pos, first: true };
    if (b.act === "dance") return b.x.teach || b.x.left === 3 && b.x.moved <= 1 ? { hint: "watch", at: home(b).pos, first: true } : null;
    if (b.act !== "guess") return null;
    return b.x.clue >= 3 ? { hint: "here", at: home(b).pos, first: true } : { hint: "pick", at: null };
  },
};
const beside: V3 = [0, 0, 0];
