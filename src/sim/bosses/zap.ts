/**
 * Zap. A cheeky ball of lightning in sneakers who plays tag. His touch does not hurt: it charges a hero. So let him catch you, run to a dark bulb before the spark fizzles, and it lights.
 * Each bulb takes light out of him. When all that are needed burn, he is empty and small: kick. The rules of the spark and the bulbs are in ../spark.ts.
 *
 * SIZE. 1 is about 2 m high. It shrinks with each bulb to 0.62, and 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.5    he falls out of the clouds as lightning, and springs on his sneakers. The whole entrance after a loss
 *   SHOW, in the intro, `x.demo` 1: he tags the partner, she runs to a bulb and lights it, he gets smaller and is startled, and takes the light back
 *   still        between two things. He hops on the spot
 *   ready 1      he paws the ground like a sprinter and looks at whom he will catch
 *   tag 5        he runs to him, a little faster all the time
 *   laugh 0.9    he has caught him, and points at his hair
 *   tease        as long as the hero has the spark. He hops about and sticks his tongue out. Stage 3: he comes and wants it back
 *   pout 0.9     the spark is gone in vain, or he has taken it back
 *   strike       arm up, a small cloud over a hero: a ring on the ground, then the lightning (`dur` is the warning and 0.5)
 *   ouch 0.9     a bulb has lit, and he is one part smaller
 *   empty 6      all are lit. KICK HERE. A bomb counts too
 *   hurt 0.9     the kick has hit
 *   refill 1.5   he sucks the light out of the bulbs again: all of them for the next stage, or only one when nobody has kicked (`x.back` 1)
 *   dizzy        he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he takes the light of one bulb back
 *
 * STAGES. 1: two bulbs. 2: three, one of them glides on a wire, and he strikes after each bulb. 3: four, and he wants his spark back. Then a switch passes it to the partner, who waits beside a bulb.
 * HELP. aid.ts: after some time in vain he tags the partner, who lights a bulb. The last one is left to the player, and the spark lasts longer then.
 *
 * X
 *   lit, need  bulbs that burn, and that he needs dark. dim: 0 to 1, how empty he is, eased
 *   prey       id of whom he wants to catch, or strikes
 *   m0         id of the warning, or 0
 *   demo       1 in the show. bulb: which one she lights
 *   back       see `refill`
 *   passed     1 when he has given a spark to the partner once
 *   carries    sparks that the player has carried home so far
 *   side, a    own memory: way round something, and the turn of his hops. seen: the last kick. waits, struck
 *   vain, mash, shows, due, teach   see ../aid.ts
 *
 * EVENTS { type: "boss", what }
 *   rise, land, run (he starts to catch), tag (`pos`), took (he has his spark back), warn, bolt (`pos`), ouch, empty, pat (a ball in vain), hurt, refill, wake, full (he can be lifted), teach, end. Bulbs and spark: events "spark"
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { charge, darkOnes, fizzle, nearestDark, passPlace, setLit, setUpSpark, stepSpark } from "../spark.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, units, type Body, type World } from "../world.ts";
import { makeSpot, type BossRules, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";

const R = 0.95;
const SMALL = 0.5;
const TIME = { enter: 1.5, pause: 0.5, ready: 1, tag: 5, laugh: 0.9, pout: 0.9, ouch: 0.9, empty: 6, hurt: 0.9, refill: 1.5, bolt: 0.5 };
/** The show: shorter, and where the partner waits for him. */
const SHOW = { ready: 0.6, speed: 9, ouch: 0.9, refill: 0.8, side: 3.6, ahead: 3.2, whole: 6 };
/** Which bulbs, how long the spark lasts, does he strike after a bulb, does he want it back. */
const STAGES = [
  { bulbs: 2, time: 10, strikes: false, wants: false },
  { bulbs: 3, time: 9, strikes: true, wants: false },
  { bulbs: 4, time: 9, strikes: true, wants: true },
];
/** Meters in a second. A hero runs 7.2. */
const TAG = { from: 7, more: 1.1, most: 11, reach: 1.9 };
const TEASE = { speed: 5, far: 8.5, back: 4.6, after: 2.2, reach: 1.5 };
const STRIKE = { r: 2.4, warn: 1.7, follow: 3.2 };
/** The spark of somebody who has tried in vain lasts so much longer, and that of somebody who hammers is short. */
const LONGER = 1.5;
const HAMMERED = 0.45;
const STAGGER = 1.6;

const boss = (w: World) => w.state.boss!;
const spark = (w: World) => w.state.spark!;
const stageOf = (b: Boss) => STAGES[clamp(b.stage, 1, 3) - 1];
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const OPEN = new Set(["empty"]);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function look(b: Boss, x: number, z: number, rate = 8): void {
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
const lookAt = (b: Boss, p: V3) => look(b, p[0], p[2]);
const preyOf = (w: World, b: Boss): Body => w.byId.get(b.x.prey) ?? active(w);

/** The bulbs of this stage are dark, or so many of them burn still. */
function setBulbs(w: World, b: Boss, keep = 0): void {
  const s = spark(w);
  const n = stageOf(b).bulbs;
  s.bulbs.forEach((l, i) => {
    l.used = i < n;
    if (i >= keep) setLit(w, l, false);
  });
  b.x.need = n;
}
const burning = (w: World) => spark(w).bulbs.filter((l) => l.used && l.lit).length;

/** What comes next. */
function next(w: World, b: Boss): void {
  if (waitsForHim(w, b)) {
    go(b, "still", 0.5);
    return;
  }
  const mate = partnerOf(w);
  if (wantsLesson(w, b) && mate && darkOnes(spark(w)).length > 1) {
    beginLesson(b);
    b.x.prey = mate.id;
    tell(w, "teach");
  } else b.x.prey = w.state.active;
  go(b, "ready", TIME.ready);
}
function strike(w: World, b: Boss): void {
  const p = bossPrey(w);
  b.x.prey = p.id;
  const warn = Math.max(1.4, STRIKE.warn * (w.tune.bossWarn / 1.6));
  b.x.m0 = warnRing(w, p.pos[0], p.pos[2], STRIKE.r, warn).id;
  go(b, "strike", warn + TIME.bolt);
  tell(w, "warn", p.pos);
}
function dropWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** Somewhere away from a hero and near the middle, in small hops along a circle. */
function hopAbout(w: World, b: Boss, from: V3, speed: number): void {
  b.x.a += STEP * 0.55;
  const h = headingOf(b.pos[0] - from[0], b.pos[2] - from[2]) + Math.sin(b.x.a * 1.7) * 0.9;
  glide(w, b, from[0] * 0.5 + dirX(h) * TEASE.far, from[2] * 0.5 + dirZ(h) * TEASE.far, speed, 0.3, R);
  lookAt(b, from);
}
function hit(w: World, b: Boss): void {
  dropWarning(w, b);
  gotOn(b);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  go(b, "hurt", TIME.hurt);
  tell(w, "hurt");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAt(b, active(w).pos);
    if (b.t >= 0.6 && b.t - STEP < 0.6 && !w.state.brief) tell(w, "land");
    if (b.t < b.dur || w.state.brief) return;
    const mate = partnerOf(w);
    if (!mate) {
      go(b, "still", 9);
      return;
    }
    b.x.demo = 1;
    b.x.prey = mate.id;
    go(b, "ready", SHOW.ready);
  },
  still(w, b) {
    lookAt(b, active(w).pos);
    if (b.t >= b.dur && w.state.phase === "boss") next(w, b);
  },
  ready(w, b) {
    lookAt(b, preyOf(w, b).pos);
    if (b.t < b.dur) return;
    go(b, "tag", TIME.tag);
    tell(w, "run");
  },
  tag(w, b) {
    let p = preyOf(w, b);
    // Whoever is played now is the one he wants.
    if (!b.x.demo && !b.x.teach && p.id !== w.state.active) {
      b.x.prey = w.state.active;
      p = active(w);
    }
    const down = p.act === "squashed" || p.act === "turned";
    const speed = b.x.demo ? SHOW.speed : Math.min(TAG.most, TAG.from + TAG.more * b.t);
    if (!down) glide(w, b, p.pos[0], p.pos[2], speed, 0.4, R * 0.8);
    lookAt(b, p.pos);
    if (!down && flatDist(b.pos, p.pos) < TAG.reach) {
      const more = b.x.shows ? LONGER : 1;
      charge(w, p, b.x.demo ? 6 : stageOf(b).time * more * (1 + 0.25 * Math.max(0, w.tune.ease)) * (hammers(b) ? HAMMERED : 1));
      tell(w, "tag", p.pos);
      go(b, "laugh", TIME.laugh);
      return;
    }
    if (b.t >= b.dur) go(b, "still", TIME.pause);
  },
  laugh(w, b) {
    lookAt(b, preyOf(w, b).pos);
    if (b.t < b.dur) return;
    go(b, "tease");
  },
  tease(w, b) {
    const s = spark(w);
    const u = s.unit === null ? undefined : w.byId.get(s.unit);
    if (!u) {
      // Gone in vain.
      if (b.x.teach) b.x.teach = 0;
      go(b, "pout", TIME.pout);
      return;
    }
    if (b.x.demo) {
      lookAt(b, u.pos);
      return;
    }
    if (stageOf(b).wants && !b.x.teach && b.t > TEASE.after) {
      glide(w, b, u.pos[0], u.pos[2], TEASE.back, 0.3, R);
      lookAt(b, u.pos);
      if (flatDist(b.pos, u.pos) > TEASE.reach || u.act === "squashed") return;
      fizzle(w);
      tell(w, "took", u.pos);
      go(b, "pout", TIME.pout);
      return;
    }
    hopAbout(w, b, u.pos, TEASE.speed);
  },
  pout(w, b) {
    lookAt(b, active(w).pos);
    if (b.t >= b.dur) strike(w, b);
  },
  strike(w, b) {
    const d = findWarning(w, b.x.m0);
    const p = preyOf(w, b);
    if (d) {
      const left = d.dur - d.t;
      if (left > w.tune.commit + 0.5 && p.act !== "squashed") {
        const dx = p.pos[0] - d.pos[0];
        const dz = p.pos[2] - d.pos[2];
        const l = hyp(dx, dz) || 1;
        const step = Math.min(l, STRIKE.follow * STEP);
        d.pos[0] += (dx / l) * step;
        d.pos[2] += (dz / l) * step;
      }
      lookAt(b, d.pos);
      if (d.t < d.dur) return;
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "bolt");
      tell(w, "bolt", d.pos);
      dropWarning(w, b);
    }
    if (b.t >= b.dur) go(b, "still", w.tune.bossRest * 0.35);
  },
  ouch(w, b) {
    lookAt(b, active(w).pos);
    if (b.t < b.dur) return;
    if (b.x.demo) {
      b.x.back = 0;
      go(b, "refill", SHOW.refill);
      tell(w, "refill");
    } else if (b.x.lit >= b.x.need) {
      go(b, "empty", TIME.empty + (b.x.shows ? 3 : 0));
      tell(w, "empty");
    } else if (stageOf(b).strikes) strike(w, b);
    else go(b, "still", TIME.pause);
  },
  empty(w, b) {
    lookAt(b, active(w).pos);
    stagger(w, b, STAGGER, R);
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur + w.tune.dizzyMore) return;
    b.x.back = 1;
    go(b, "refill", TIME.refill * 0.7);
    tell(w, "refill");
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.x.back = 0;
      go(b, "refill", TIME.refill);
      tell(w, "refill");
      return;
    }
    go(b, "dizzy", 7 + (b.x.shows ? 3 : 0) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  refill(w, b) {
    // One bulb after the other goes dark.
    const lit = spark(w).bulbs.filter((l) => l.lit);
    const stay = b.x.back ? b.x.need - 1 : 0;
    if (b.t > b.dur * 0.35 && lit.length > stay && b.t > b.dur * (0.35 + 0.5 * (1 - lit.length / Math.max(1, b.x.need)))) setLit(w, lit[lit.length - 1], false);
    if (b.t < b.dur) return;
    if (b.x.demo) {
      go(b, "still", 9);
      return;
    }
    if (!b.x.back) b.stage = Math.min(3, b.stage + 1);
    setBulbs(w, b, b.x.back ? 99 : 0);
    b.x.back = b.x.waits = 0;
    go(b, "still", TIME.pause);
  },
  dizzy(w, b) {
    stagger(w, b, STAGGER, R);
    if (b.t < b.dur) return;
    b.x.back = 1;
    tell(w, "wake");
    go(b, "refill", TIME.refill * 0.7);
    tell(w, "refill");
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const place: V3 = [0, 0, 0];

export const zap: BossRules = {
  intro: SHOW.whole,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    setUpSpark(w);
    const b: Boss = {
      id: "zap", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { lit: 0, need: 2, dim: 0, prey: a.id, m0: 0, demo: 0, back: 0, carries: 0, side: 1, a: 0, seen: 0, waits: 0, bulb: 0, passed: 0, ...aidX() },
    };
    setBulbs(w, b);
    b.x.bulb = 1;
    fizzle(w);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.back = b.x.lit = 0;
    fizzle(w);
    setBulbs(w, b);
    go(b, "still", TIME.pause);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepSpark(w);
    stepAid(w, b);
    const was = b.x.lit;
    if (w.state.events.some((e) => e.type === "spark" && e.what === "pass")) b.x.passed = 1;
    if (!LIMP.has(b.act)) {
      b.x.lit = burning(w);
      const light = w.state.events.find((e) => e.type === "spark" && e.what === "lit");
      if (light && light.type === "spark" && b.x.lit > was && b.act !== "refill") {
        if (!b.x.demo && !b.x.teach) b.x.carries++;
        if (b.x.lit < b.x.need && !b.x.demo) {
          const { shows } = b.x;
          gotOn(b);
          b.x.shows = shows;
        }
        w.stale = 0;
        b.x.teach = 0;
        dropWarning(w, b);
        go(b, "ouch", b.x.demo ? SHOW.ouch : TIME.ouch);
        tell(w, "ouch");
      }
    }
    ACTS[b.act](w, b);
    const dim = LIMP.has(b.act) || b.act === "hurt" ? 1 : b.x.demo ? b.x.lit * 0.5 : b.x.lit / Math.max(1, b.x.need);
    b.x.dim += clamp(dim - b.x.dim, -STEP * 1.6, STEP * 1.6);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed") {
      b.size = 1 - 0.38 * b.x.dim;
      if (w.state.phase !== "bossIntro") keepOpen(w, b.pos);
      pushOut(w.ground, b.pos, R * 0.8);
    }
    b.solid = OPEN.has(b.act) || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    // While somebody carries the spark nothing asks for a kick: it would cost him a part of it.
    if (LIMP.has(b.act) || b.act === "enter" || b.act === "hurt" || spark(w).unit === w.state.active) return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    bodySpot.sure = OPEN.has(b.act);
    some.push(bodySpot);
    return some;
  },
  bulks: () => [],
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.act === "hurt" || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (OPEN.has(b.act)) {
      hit(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (!OPEN.has(b.act) || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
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
  /** Where the partner goes: in the show and in a lesson to him and then to a bulb. In stage 3 she waits for a pass. */
  across(w, u) {
    const b = boss(w);
    const s = spark(w);
    if (b.x.demo || (w.state.phase === "bossIntro" && !w.state.brief)) {
      const side = b.x.bulb ? 1 : -1;
      if (s.unit === u.id) return s.bulbs[b.x.bulb].pos;
      place[0] = w.spec.bossStart[0] + side * SHOW.side;
      place[2] = w.spec.bossStart[2] + SHOW.ahead;
      return place;
    }
    if (s.unit === u.id) return nearestDark(w, u.pos)?.pos ?? null;
    return stageOf(b).wants ? passPlace(w, place) : null;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 2.6 + w.tune.dizzyMore);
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
    if (OPEN.has(b.act)) return { hint: "kick", at: b.pos, first: true };
    if (b.x.demo || LIMP.has(b.act)) return null;
    if (spark(w).unit === w.state.active) {
      const to = nearestDark(w, active(w).pos);
      // The partner stands at a bulb that is far away: the switch passes the spark, until he has done it once.
      const mate = partnerOf(w);
      const beside = mate && nearestDark(w, mate.pos);
      if (stageOf(b).wants && !b.x.passed && to && beside && flatDist(to.pos, active(w).pos) > 6.5 && flatDist(beside.pos, mate.pos) < 5) return { hint: "pass", at: mate.pos, first: true };
      return to ? { hint: "bulb", at: to.pos, first: w.state.warnings.length === 0 } : null;
    }
    // Come and get it: until he has done it twice, and whenever he gets no further.
    if ((b.act === "ready" || b.act === "tag") && b.x.prey === w.state.active && (b.x.carries < 2 || b.x.vain > 20)) return { hint: "spark", at: b.pos };
    return null;
  },
};
