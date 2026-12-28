/**
 * Mister Blank. Tall, white and offended: nobody has ever coloured him in. A ball does nothing to him while he is white.
 * So give him colour: step into a puddle of paint, run to him and touch him. The part with the shape of this paint fills with colour. When all his shapes are coloured he is happy and dances slowly: kick him.
 * Then all his colours burst off him and flood the white book. He is white again, and wants more of them the next time. After the third time he keeps them, and is dizzy.
 *
 * HIS SHAPES  1 heart on the coat, 2 star on the curls, 3 drop on the trousers, 4 leaf on the shoes. A round uses the first two, three, or all four of them.
 *   Round 2 has a puddle too many: he has no leaf then. Round 3 has no leaf puddle: star paint and drop paint make it. And once he washes a colour off.
 *
 * SIZE. About 3.1 m high at size 1, `pos` is on the ground between his feet.
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   SHOW, in the intro, `x.demo` 1: enter, then the partner runs through the heart puddle and touches him: color, then fuss (he wipes it off). After a loss only `enter`
 *   enter 1.1   he comes in with his nose up
 *   still       he looks at the hero, arms folded
 *   walk        he stalks about, and backs away from whoever drips with a paint that he needs
 *   color 0.9   the part `x.part` fills with colour from below. He stands still and giggles
 *   no 0.7      this paint fits none of his white shapes: he shakes it off
 *   aim         rings on the ground, he shakes a bottle of white-out. Then blot 0.5
 *   scrub 4     he rubs the part `x.part` with a sponge. A ball or fresh paint stops it. Else it is white again
 *   glad 7      KICK HERE. A bomb counts too
 *   fuss 0.8    he is cross again
 *   hurt 1.7    the kick has hit, and the colours fly
 *   dizzy       he can be lifted. Then carried, flying, jailed
 *
 * PARTS  the puddles, "paint-1" to "paint-4", act sit.
 * X  c1 to c4 1 coloured (2 while it fills up). part: of `color` and `scrub`. paint 0 to 4 and by: which hero drips with which paint. goal: the puddle that the sign shows, 0 none.
 *    rest: seconds until the next attack. washed: he has done it. m0 to m2 ids of warnings. in and mate: the puddle in which the hero and the partner stand. demo, seen the last kick, waits, side (glide), tx tz where he goes. vain, mash, shows, due, teach: ../aid.ts
 * EVENTS { type: "boss", what }: enter, dip, mix, drip, color, no, warn, blot, scrub, sponge, washed, glad, fuss, flood, hurt, full (he can be lifted), teach, end
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { PAINTS, PUDDLE, PUDDLES } from "../../worlds/coloringbook.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, units, type Body, type World } from "../world.ts";
import { makeSpot, type BossRules, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";

const R = 0.95, SMALL = 0.5, /** So near counts as a touch, from his middle. */ TOUCH = 2.1;
const TIME = { enter: 1.1, still: 0.5, color: 0.9, no: 0.7, blot: 0.5, scrub: 4, glad: 7, fuss: 0.8, hurt: 1.7 };
/** Meters in a second, by round. A hero runs 7.2. */
const SPEED = [2.2, 2.7, 3.1];
/** White-out: radius of a ring, seconds of warning, seconds between two attacks. */
const BLOT = { r: 2.2, warn: 1.7, rest: [6, 5, 4.5] };
/** He stays so near to the middle. */
const HOME = 8;
const LEAF = 4;

const boss = (w: World) => w.state.boss!;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["still", "walk"]);
/** Touching him counts in these acts. */
const OPEN = new Set(["still", "walk", "aim", "blot", "scrub"]);
function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function lookAt(b: Boss, p: V3): void {
  if (hyp(p[0] - b.pos[0], p[2] - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 7 * STEP);
}
/** How many shapes he has in this round. */
const shapes = (b: Boss) => clamp(b.stage, 1, 3) + 1;
const isWhite = (b: Boss, n: number) => n >= 1 && n <= shapes(b) && !b.x[`c${n}`];
const whites = (b: Boss) => [1, 2, 3, 4].filter((n) => isWhite(b, n));
const isDrop = (n: number) => n === 2 || n === 3;
/** Star and drop paint together, while he still wants the leaf. */
const mixes = (b: Boss, has: number, more: number) => isDrop(has) && isDrop(more) && has !== more && isWhite(b, LEAF);
/** The puddles of this round. */
const lay = (b: Boss) => PUDDLES[clamp(b.stage, 1, 3) - 1].map((p, i) => ({ id: `paint-${i + 1}`, pos: at(p), heading: 0, act: "sit", t: 0, dur: 0 }));
const puddle = (b: Boss, n: number) => b.parts!.find((p) => p.id === `paint-${n}`);
/** Which puddle he should step into next: the nearest one that helps. It stays the same until he has got on. */
function aim(w: World, b: Boss): void {
  const all = whites(b), a = active(w).pos, mine = b.x.by === (b.x.teach ? w.state.partner : w.state.active) ? b.x.paint : 0;
  // Half of the leaf is on him: now the other half.
  if (mine && isDrop(mine) && !isWhite(b, mine) && isWhite(b, LEAF)) b.x.goal = 5 - mine;
  else {
    const good = all.filter((n) => puddle(b, n)), from = good.length ? good : all.length ? [2, 3] : [];
    if (!from.includes(b.x.goal)) b.x.goal = from.sort((p, q) => flatDist(puddle(b, p)!.pos, a) - flatDist(puddle(b, q)!.pos, a))[0] ?? 0;
  }
}
const useful = (b: Boss) => b.x.paint > 0 && isWhite(b, b.x.paint);

function clean(w: World, b: Boss, loud = true): void {
  if (!b.x.paint) return;
  const u = w.byId.get(b.x.by);
  b.x.paint = 0;
  b.x.by = -1;
  if (loud && u) tell(w, "drip", u.pos);
}
/** Whoever is played steps into the puddles, and in the show and in a lesson the partner. A puddle counts when he comes in, not while he stands there. */
function dip(w: World, b: Boss): void {
  const who = b.x.paint ? w.byId.get(b.x.by) : undefined;
  if (who && (who.act === "turned" || who.act === "squashed")) clean(w, b);
  for (const p of b.parts!) p.t += STEP;
  if (!b.x.demo) {
    const n = into(b, active(w), "in");
    if (n) {
      // He does it himself: the lesson is over.
      b.x.teach = 0;
      take(w, b, active(w), n);
    }
  }
  const u = b.x.demo || b.x.teach ? partnerOf(w) : undefined, n = u ? into(b, u, "mate") : 0;
  if (n) take(w, b, u!, n);
}
/** The puddle that he has just come into, or 0. `key` remembers where he stands. */
function into(b: Boss, u: Body, key: string): number {
  const p = u.act === "squashed" || u.act === "turned" ? undefined : b.parts!.find((q) => flatDist(u.pos, q.pos) <= PUDDLE), n = p ? Number(p.id.slice(6)) : 0, was = b.x[key];
  b.x[key] = n;
  return n === was ? 0 : n;
}
function take(w: World, b: Boss, u: Body, n: number): void {
  const has = b.x.by === u.id ? b.x.paint : 0;
  if (has === n || (has === LEAF && isDrop(n) && isWhite(b, LEAF))) return;
  const both = mixes(b, has, n), p = puddle(b, n)!;
  b.x.paint = both ? LEAF : n;
  b.x.by = u.id;
  p.t = 0;
  tell(w, both ? "mix" : "dip", p.pos);
}
function dropWarnings(w: World, b: Boss): void {
  for (const m of ["m0", "m1", "m2"]) {
    if (b.x[m]) endWarning(w, b.x[m]);
    b.x[m] = 0;
  }
}
/** Somebody with paint touches him. */
function touch(w: World, b: Boss): void {
  if (!b.x.paint || !OPEN.has(b.act)) return;
  const u = w.byId.get(b.x.by), n = b.x.paint;
  if (!u || flatDist(u.pos, b.pos) > TOUCH) return;
  dropWarnings(w, b);
  if (!isWhite(b, n)) {
    clean(w, b, false);
    go(b, "no", TIME.no);
    tell(w, "no");
    return;
  }
  clean(w, b, false);
  if (!b.x.demo) gotOn(b);
  b.x[`c${n}`] = 2;
  b.x.part = n;
  go(b, "color", TIME.color);
  tell(w, "color");
}
function next(w: World, b: Boss): void {
  if (waitsForHim(w, b)) {
    go(b, "still", 0.5);
    return;
  }
  if (wantsLesson(w, b)) {
    beginLesson(b);
    clean(w, b, false);
    b.x.mate = 0;
    aim(w, b);
    tell(w, "teach");
  }
  // The place that is farthest from whoever drips, and else a stroll near the middle.
  const a = active(w).pos, shy = useful(b) || b.x.teach;
  let best = -99;
  for (let i = 0; i < 8; i++) {
    const h = (i / 8) * Math.PI * 2 + b.x.rest, x = b.pos[0] + Math.sin(h) * 4.5, z = b.pos[2] - Math.cos(h) * 4.5, far = hyp(x - a[0], z - a[2]);
    const value = (shy ? far : -Math.abs(far - 7)) - Math.max(0, hyp(x, z) - HOME) * 3;
    if (value <= best) continue;
    best = value;
    b.x.tx = x;
    b.x.tz = z;
  }
  go(b, "walk", 1.7);
}
function strike(w: World, b: Boss): void {
  const p = bossPrey(w), n = clamp(b.stage, 1, 3), warn = Math.max(1.5, BLOT.warn * (w.tune.bossWarn / 1.6)), side = headingOf(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]);
  // The first ring is his, the others lie beside it, and between them is room.
  for (let i = 0; i < n; i++) {
    const k = i === 0 ? 0 : i === 1 ? 5.4 : -5.4, x = p.pos[0] + Math.cos(side) * k, z = p.pos[2] + Math.sin(side) * k;
    if (hyp(x, z) < w.ground.radius - 1) b.x[`m${i}`] = warnRing(w, x, z, BLOT.r, warn).id;
  }
  b.x.rest = BLOT.rest[n - 1] + w.tune.bossRest * 0.4;
  go(b, "aim", warn);
  tell(w, "warn", p.pos);
}
function hit(w: World, b: Boss): void {
  gotOn(b);
  clean(w, b, false);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  go(b, "hurt", TIME.hurt);
  tell(w, "flood");
  tell(w, "hurt");
}
/** The kick hits his hand with the sponge. */
function save(w: World, b: Boss): void {
  gotOn(b);
  b.x[`c${b.x.part}`] = 1;
  go(b, "fuss", TIME.fuss);
  tell(w, "sponge");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAt(b, active(w).pos);
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    go(b, "still", 9);
  },
  still(w, b) {
    lookAt(b, (b.x.demo && partnerOf(w) ? partnerOf(w)! : active(w)).pos);
    if (b.x.demo || b.t < b.dur || w.state.phase !== "boss") return;
    if (b.stage === 3 && !b.x.washed && whites(b).length === 1) {
      b.x.washed = 1;
      b.x.part = [4, 3, 2, 1].find((n) => b.x[`c${n}`])!;
      go(b, "scrub", TIME.scrub + (b.x.shows ? 1.5 : 0));
      tell(w, "scrub");
    } else if (b.x.rest <= 0 && !b.x.teach && !wantsLesson(w, b)) strike(w, b);
    else next(w, b);
  },
  walk(w, b) {
    glide(w, b, b.x.tx, b.x.tz, b.x.teach ? 1.2 : SPEED[clamp(b.stage, 1, 3) - 1], 0.4, R);
    lookAt(b, active(w).pos);
    if (b.t >= b.dur || hyp(b.pos[0] - b.x.tx, b.pos[2] - b.x.tz) < 0.6) go(b, "still", TIME.still);
  },
  color(w, b) {
    if (b.t < b.dur) return;
    b.x[`c${b.x.part}`] = 1;
    b.x.teach = 0;
    if (b.x.demo) {
      go(b, "fuss", TIME.fuss);
      tell(w, "fuss");
      return;
    }
    aim(w, b);
    if (whites(b).length) {
      go(b, "still", TIME.still);
      return;
    }
    go(b, "glad", TIME.glad + (b.x.shows ? 3 : 0) + w.tune.dizzyMore);
    tell(w, "glad");
  },
  no(_w, b) {
    if (b.t >= b.dur) go(b, "still", TIME.still);
  },
  aim(w, b) {
    const d = findWarning(w, b.x.m0);
    if (d) lookAt(b, d.pos);
    if (b.t < b.dur) return;
    const all = [b.x.m0, b.x.m1, b.x.m2].map((id) => findWarning(w, id)).filter((x) => x !== undefined);
    for (const u of units(w)) if (u.side === "hero" && all.some((x) => covers(x, u.pos[0], u.pos[2]))) hitHero(w, u, "blot");
    for (const x of all) tell(w, "blot", x.pos);
    dropWarnings(w, b);
    go(b, "blot", TIME.blot);
  },
  blot(w, b) {
    if (b.t >= b.dur) go(b, "still", w.tune.bossRest * 0.3);
  },
  scrub(w, b) {
    lookAt(b, active(w).pos);
    if (b.t < b.dur) return;
    b.x[`c${b.x.part}`] = 0;
    aim(w, b);
    go(b, "still", TIME.still);
    tell(w, "washed");
  },
  glad(w, b) {
    lookAt(b, active(w).pos);
    // Whoever holds a bad guy just now gets some more time.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur) return;
    // Only the last one is white again, not all of them.
    b.x[`c${shapes(b)}`] = 0;
    aim(w, b);
    go(b, "fuss", TIME.fuss);
    tell(w, "fuss");
  },
  fuss(_w, b) {
    if (b.x.demo && b.t > b.dur * 0.5) b.x.c1 = 0;
    if (b.t < b.dur) return;
    b.x.waits = 0;
    go(b, "still", b.x.demo ? 9 : TIME.still);
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      Object.assign(b.x, { c1: 0, c2: 0, c3: 0, c4: 0, goal: 0, rest: 2.5, in: 0, mate: 0 });
      b.parts = lay(b);
      aim(w, b);
      go(b, "still", TIME.still);
      return;
    }
    b.parts = [];
    b.x.goal = 0;
    go(b, "dizzy", 8 + (b.x.shows ? 3 : 0) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    // He is awake, and has lost one colour.
    b.parts = lay(b);
    b.x.c1 = 0;
    aim(w, b);
    go(b, "fuss", TIME.fuss);
    tell(w, "fuss");
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

const bodySpot = makeSpot(BOSS), some: Spot[] = [], place: V3 = [0, 0, 0];
/** Now a ball does something to him. */
const soft = (b: Boss) => !b.x.demo && (b.act === "glad" || b.act === "scrub");
function struck(w: World, b: Boss): void {
  if (b.act === "scrub") save(w, b);
  else hit(w, b);
}

export const blank: BossRules = {
  intro: 5.4,
  progress: ["color", "sponge"],
  create(w, stage) {
    const p = w.spec.bossStart, a = active(w);
    const b: Boss = {
      id: "blank", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { c1: 0, c2: 0, c3: 0, c4: 0, part: 1, paint: 0, by: -1, goal: 0, rest: 3, washed: 0, tx: 0, tz: 0, m0: 0, m1: 0, m2: 0, demo: 0, seen: 0, waits: 0, side: 1, in: 0, mate: 0, ...aidX() }, parts: [],
    };
    b.parts = lay(b);
    if (!w.state.brief) tell({ ...w, state: { ...w.state, boss: b } } as World, "enter");
    return b;
  },
  begin(w) {
    const b = boss(w);
    Object.assign(b.x, { demo: 0, c1: 0, c2: 0, c3: 0, c4: 0, paint: 0, by: -1, goal: 0, rest: 3, in: 0, mate: 0 });
    b.parts = lay(b);
    aim(w, b);
    go(b, "still", TIME.still);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    // The partner did not get there: he tries it again later.
    if (b.x.teach && (b.x.teach += STEP) > 15) b.x.teach = 0;
    if (!LIMP.has(b.act)) {
      if (FREE.has(b.act) && !b.x.demo) b.x.rest -= STEP;
      const had = b.x.paint, by = b.x.by;
      dip(w, b);
      touch(w, b);
      if (b.x.paint !== had || b.x.by !== by) aim(w, b);
    }
    ACTS[b.act](w, b);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed") {
      b.size = 1;
      if (w.state.phase !== "bossIntro") keepOpen(w, b.pos);
      pushOut(w.ground, b.pos, R * 0.8);
    }
    b.solid = b.act === "glad" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (LIMP.has(b.act) || b.act === "enter" || b.act === "hurt") return some;
    Object.assign(bodySpot, { x: b.pos[0], z: b.pos[2], r: R, sure: soft(b) });
    some.push(bodySpot);
    return some;
  },
  bulks: () => [],
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.act === "hurt" || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (soft(b)) {
      struck(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (!soft(b) || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    struck(w, b);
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
  /** In the show and in a lesson the partner runs through the puddle, and then to him. */
  across(w) {
    const b = boss(w), u = partnerOf(w), n = b.x.demo || w.state.phase === "bossIntro" ? 1 : b.x.goal;
    if (!u || (!b.x.teach && (w.state.phase !== "bossIntro" || w.state.brief))) return null;
    if (b.act === "fuss" || b.act === "color") return at(u.pos);
    const on = b.x.by === u.id && useful(b) ? b.pos : puddle(b, n)?.pos;
    if (!on) return null;
    place[0] = on[0];
    place[2] = on[2];
    return place;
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
    const b = boss(w), d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo || LIMP.has(b.act)) return null;
    if (b.act === "glad") return { hint: "glad", at: b.pos, first: true };
    if (b.act === "scrub") return { hint: "sponge", at: b.pos, first: true };
    if (!OPEN.has(b.act)) return null;
    if (b.x.by === w.state.active && useful(b)) return { hint: `paint-${PAINTS[b.x.paint]}`, at: b.pos };
    const n = b.x.goal, p = n ? puddle(b, n) : undefined;
    if (!p) return null;
    // Only the leaf is white: this puddle is one half of it.
    return { hint: isWhite(b, n) ? `dip-${PAINTS[n]}` : `mix-${PAINTS[n]}`, at: p.pos };
  },
};
