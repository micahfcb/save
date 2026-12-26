/**
 * The Swing King, a monkey of ropes and tires. He sits in the tire of the giant swing and sweeps through the arena, from one end to the other. Nobody can stop him: but push him, as you push a swing.
 * Stand behind the end of his way and kick when he hangs there: he flies higher. After the last push he goes right round the bar and hangs there like a knot. Then kick him.
 *
 * SIZE. 1 in his tire: 3 m high with his crown. 0.5 when he is carried. `pos` is his middle seen from above, pos[1] the height of the seat (swinger-swing.ts), 0 on the ground.
 *
 * ACTS (boss.act). `dur` is the full length, 0 open-ended.
 *   enter 1.5    he swings in from the left end to the right one. In the show (x.show 1): hang 2 with a push of a friend, swoosh, over, knot 0.9. Nobody can be hurt
 *   hang         he hangs at one end for a moment and wobbles. PUSH HERE, from behind. The strip on the ground shows his way
 *   swoosh 1.25  through the middle to the other end. x.pushed 1: he was pushed, and goes higher
 *   round 1.3    stage 2: at the other end he runs round in the air, and comes back another way
 *   hop 0.7      stage 3: he jumps over to the other tire
 *   look 2       he stands up in his tire and looks at somebody, the ring lies there. leap 0.8: he lets go. flop 1.6: he lies on his belly. climb 1.1: back into his tire
 *   over 1.6     the last push: right round the bar, and the rope winds up
 *   knot 6       KICK HERE. He hangs in his rope near the ground, head down
 *   hit 1.2      the rope unwinds and he spins. x.lost: so many of his things have flown off: 1 the crown, 2 the bow tie, 3 the rope breaks
 *   free 0.9     nobody kicked, or after `hit`: he shakes himself and swings up to one end
 *   dizzy        on the ground: he can be lifted. Then carried, flying, jailed 2.4
 *
 * STAGES. 1: always the same way, two pushes. 2: his way turns after each time, three pushes. 3: two swings side by side, and he jumps from the one to the other. Two pushes. Whoever finds it hard needs only two everywhere.
 *
 * PARTS: "place0", "place1": where to stand behind the two ends of his way now. act: "on", "lit" (he hangs before it and a push counts), "off".
 *
 * NUMBERS (boss.x): hook (0 to 2, see HOOKS), e (heading from the hook to the end where he is or was last), wide (how far that end is out), to (how far the next one is), up (pushes in a row), need, pushed, lost,
 *    lit (1: a push counts now), show, teach (the partner pushes), dx, dz (where he lands), sx, sy, sz (where he began to jump or to climb), turn (how far his way turns in `round`), m0 (his warning).
 *    Own memory: ease and away (see patience), miss (ends without a push), jumps (ends until he jumps down), next (2: the other tire), seen, wakes, prey, told, and those of aid.ts.
 *
 * EVENTS { type: "boss", what }: rise, hang, push (it counted), whee (he swings on, pushed), swoosh, round, hop, look, leap, flop, climb, lower (nobody pushed: he is lower again), against (from the wrong side), early, whirl (only hammered), over, knot,
 *   hurt (a kick), full (he can be lifted), free, wake, teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { canKick, kick } from "../ball.ts";
import { hitHero } from "../caught.ts";
import { fitOnes } from "../cheek.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, mix, turnTo, wrap } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { keepOpen } from "./move.ts";
import { BAR, BEHIND, HOOKS, WIDE, heightAt, sway } from "./swinger-swing.ts";

const TIME = { enter: 1.5, swoosh: 1.25, round: 1.3, hop: 0.7, look: 2, leap: 0.8, flop: 1.6, climb: 1.1, over: 1.6, knot: 6, hit: 1.2, free: 0.9 };
/** He hangs at the end for so long, and longer for whoever tries in vain. After a push it takes a moment until he flies. */
/** With two tires the way is long, and the strip must not lie there for ever. */
const flight = (b: Boss) => (b.stage === 3 ? 1.1 : TIME.swoosh);
const HANG = { stage: [2.1, 2, 2], more: 2.2, after: 0.35 };
const NEED = [2, 3, 2];
const SMALL = 0.5;
const STRIP = 2.6;
const RING = 2.3;
const EASY = { from: 12, to: 40 };
const MASH = 4.4;
/** A push counts from behind and from the side. This is the cosine of the last angle. */
const SIDE = -0.25;
/** So many ends without a push, and he is one push lower again. */
const MISS = 4;
const TOUCH = 1.7;
const FAR = 13;

const boss = (w: World) => w.state.boss!;
const GONE_AWAY = new Set(["carried", "flying", "jailed"]);
const LIES = new Set(["knot", "dizzy", "flop"]);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
/** 0 to 1: how much time and how many chances he gives. It grows while somebody tries in vain, and each push takes only a part of it away again. Whoever does not play at all gets none. */
const patience = (b: Boss) => b.x.away ? 0 : Math.max(b.x.ease, clamp((b.x.vain - EASY.from) / (EASY.to - EASY.from), 0, 1));
const mashes = (w: World, b: Boss) => w.cheek.vain >= MASH || hammers(b);
const coming = (w: World) => w.state.ball.state === "flying" && w.kick.at === BOSS;
const wideOf = (b: Boss) => WIDE.first + (WIDE.more * b.x.up) / b.x.need;

/** On the swing: `d` meters from the hook toward `e`. Negative: on the other side. */
function place(b: Boss, d: number, e = b.x.e): void {
  b.pos[0] = HOOKS[b.x.hook] + dirX(e) * d;
  b.pos[2] = BAR.z + dirZ(e) * d;
  b.pos[1] = heightAt(Math.abs(d));
}
/** Where to stand behind an end of his way. side 1: this end, -1: the other one. In stage 3 the other end belongs to the other tire. */
function standAt(w: World, b: Boss, side: 1 | -1, to: V3): void {
  const far = side * (wideOf(b) + BEHIND);
  const x = b.x.need && b.stage === 3 ? HOOKS[dirX(b.x.e) * side > 0 ? 2 : 1] : HOOKS[b.x.hook];
  to[0] = x + dirX(b.x.e) * far;
  to[1] = 0;
  to[2] = BAR.z + dirZ(b.x.e) * far;
  pushOut(w.ground, to, 0.7);
}
/** Is this place behind him, or at least beside him? */
function behind(b: Boss, x: number, z: number): boolean {
  const dx = x - b.pos[0];
  const dz = z - b.pos[2];
  return (dx * dirX(b.x.e) + dz * dirZ(b.x.e)) / (hyp(dx, dz) || 1) > SIDE;
}
const outer = (b: Boss) => b.stage < 3 || dirX(b.x.e) * HOOKS[b.x.hook] > 0;

function calmSign(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- At one end

const BREAK = { from: 8, to: 18 };
function hang(w: World, b: Boss): void {
  b.x.wide = wideOf(b);
  place(b, b.x.wide);
  b.x.pushed = 0;
  if (wantsLeap(w, b)) {
    b.x.jumps = 2 + Math.round(4 * patience(b));
    look(w, b);
    return;
  }
  b.x.jumps--;
  go(b, "hang", b.x.show ? 2 : HANG.stage[b.stage - 1] + HANG.more * patience(b));
  b.x.lit = 1;
  if (!b.x.show) {
    const m = warnLine(w, b.pos, b.pos[0], b.pos[2], STRIP, b.dur);
    b.x.m0 = m.id;
    aimLine(w, b);
  }
  tell(w, "hang");
}
/** The strip goes to where he will be next. In stage 3 as far as the other tire takes him. */
function aimLine(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  if (!m || m.shape.kind !== "line") return;
  const far = wideOf(b) + 0.4;
  const x = b.stage === 3 ? HOOKS[dirX(b.x.e) > 0 ? 1 : 2] : HOOKS[b.x.hook];
  m.shape.to[0] = x - dirX(b.x.e) * far;
  m.shape.to[2] = BAR.z - dirZ(b.x.e) * far;
}
/** Not while the player has put the tablet down, and seldom while few are left or the played one is in danger. */
function wantsLeap(w: World, b: Boss): boolean {
  if (b.x.show || w.state.phase !== "boss" || b.x.teach || b.x.jumps > 0 || !outer(b) || w.state.warnings.length || (w.cheek.idle > BREAK.from && w.cheek.idle < BREAK.to)) return false;
  // From the far tire nobody would see him stand up.
  if (Math.abs(active(w).pos[0] - b.pos[0]) > FAR) return false;
  return !((active(w).cracked || fitOnes(w) < 3) && b.x.jumps > -3);
}
function push(w: World, b: Boss): void {
  b.x.ease = patience(b) * 0.85;
  b.x.lit = 0;
  b.x.pushed = 1;
  b.x.miss = 0;
  b.x.up++;
  b.dur = b.t + HANG.after;
  // Pushed he only has fun: this time he sweeps nobody away.
  calmSign(w, b);
  if (!b.x.show) gotOn(b);
  tell(w, "push");
}
/** What a kick that reaches him does. True when it was a push. */
function kicked(w: World, b: Boss, from: boolean): boolean {
  if (b.act !== "hang" || !b.x.lit) {
    tell(w, "early");
    return false;
  }
  if (mashes(w, b)) {
    // He spins in his tire until he is dizzy from laughing, and hangs lower than before.
    b.x.lit = 0;
    b.x.up = Math.max(0, b.x.up - 1);
    tell(w, "whirl");
    return false;
  }
  if (!from) {
    tell(w, "against");
    return false;
  }
  push(w, b);
  return true;
}

// --- He lets go

function look(w: World, b: Boss): void {
  const u = bossPrey(w);
  b.x.lit = 0;
  b.x.prey = u.id;
  go(b, "look", Math.max(TIME.look, w.tune.bossWarn + 0.4) + patience(b));
  b.x.m0 = warnRing(w, u.pos[0], u.pos[2], RING, b.dur).id;
  aimRing(w, b);
  tell(w, "look");
}
function aimRing(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  const u = w.byId.get(b.x.prey) ?? active(w);
  if (!m) return;
  const p: V3 = [u.pos[0], 0, u.pos[2]];
  keepOpen(w, p);
  pushOut(w.ground, p, 1);
  b.x.dx = m.pos[0] = p[0];
  b.x.dz = m.pos[2] = p[2];
  b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 7 * STEP);
}

// --- The knot

function wound(w: World, b: Boss): void {
  b.x.up = b.x.need;
  go(b, "over", b.x.show ? 1.3 : TIME.over);
  tell(w, "over");
}
function hurt(w: World, b: Boss): void {
  gotOn(b);
  b.x.lost = b.stage;
  b.x.wakes = 0;
  go(b, "hit", TIME.hit);
  say(w, { type: "ballHit", unit: BOSS, pos: [b.pos[0], 1.3, b.pos[2]], row: 0 });
  tell(w, "hurt");
}
function loose(w: World, b: Boss): void {
  b.x.up = 0;
  b.x.miss = 0;
  b.x.told = 0;
  b.x.teach = 0;
  go(b, "free", TIME.free);
  tell(w, "free");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    place(b, -b.x.wide * sway(Math.min(1, b.t / b.dur)));
    // After a loss that is his whole entrance.
    if (b.t < b.dur || w.state.brief) return;
    hang(w, b);
  },
  hang(w, b) {
    place(b, b.x.wide);
    if (b.x.show && b.t > 0.9 && !b.x.told) {
      b.x.told = 1;
      demo(w);
    }
    // A push that is already in the air still counts, and the partner gets time to come.
    if (b.t < b.dur) return;
    if (b.x.lit && coming(w) && b.t < b.dur + 0.5) {
      const m = findWarning(w, b.x.m0);
      if (m) m.dur = b.t + STEP;
      return;
    }
    if (!b.x.pushed && !b.x.show) {
      if (b.x.teach && teacherOf(w) && b.t < b.dur + 4) {
        // He waits for the partner, so the strip is no danger any more.
        calmSign(w, b);
        return;
      }
      b.x.miss++;
      if (b.x.miss >= MISS && b.x.up > 0 && patience(b) < 0.6) {
        b.x.miss = 0;
        b.x.up--;
        tell(w, "lower");
      }
    } else if (b.x.show && !b.x.pushed) push(w, b);
    b.x.lit = 0;
    b.x.to = wideOf(b);
    if (b.x.up >= b.x.need) {
      wound(w, b);
      return;
    }
    // Stage 2: not the same way back, a quarter of a turn, and a little more or less. Chosen now, so that the place and the sign are right from the start.
    b.x.turn = b.stage === 2 && !b.x.teach ? (w.rnd() < 0.5 ? -1 : 1) * w.rnd.range(0.85, 1.45) * (1 - 0.4 * patience(b)) : 0;
    go(b, "swoosh", flight(b));
    tell(w, b.x.pushed ? "whee" : "swoosh");
  },
  swoosh(w, b) {
    const k = sway(b.t / b.dur);
    place(b, k * (k > 0 ? b.x.wide : b.x.to));
    sweep(w, b);
    if (b.t < b.dur) return;
    b.x.e = wrap(b.x.e + Math.PI);
    b.x.wide = b.x.to;
    if (b.stage === 3 && !outer(b)) {
      b.x.sx = b.pos[0];
      b.x.sz = b.pos[2];
      go(b, "hop", TIME.hop);
      tell(w, "hop");
      return;
    }
    calmSign(w, b);
    if (b.stage === 2 && b.x.turn) {
      go(b, "round", TIME.round);
      tell(w, "round");
      return;
    }
    hang(w, b);
  },
  round(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    place(b, b.x.wide, b.x.e + b.x.turn * k * k * (3 - 2 * k));
    if (b.t < b.dur) return;
    b.x.e = wrap(b.x.e + b.x.turn);
    hang(w, b);
  },
  /** From the inner end of one swing to the inner end of the other, and on with it. */
  hop(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    const from = HOOKS[b.x.hook];
    const other = b.x.hook === 1 ? 2 : 1;
    const e = wrap(b.x.e + Math.PI);
    const x = HOOKS[other] + dirX(e) * b.x.wide;
    const z = BAR.z + dirZ(e) * b.x.wide;
    b.pos[0] = mix(from + dirX(b.x.e) * b.x.wide, x, k);
    b.pos[2] = mix(BAR.z + dirZ(b.x.e) * b.x.wide, z, k);
    b.pos[1] = heightAt(b.x.wide) + 5 * k * (1 - k);
    if (b.t < b.dur) return;
    b.x.hook = other;
    b.x.e = e;
    go(b, "swoosh", flight(b));
    tell(w, "swoosh");
  },
  look(w, b) {
    place(b, b.x.wide);
    if (b.dur - b.t > w.tune.commit + 0.4) aimRing(w, b);
    if (b.t < b.dur) return;
    b.x.sx = b.pos[0];
    b.x.sz = b.pos[2];
    go(b, "leap", TIME.leap);
    tell(w, "leap");
  },
  leap(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[0] = mix(b.x.sx, b.x.dx, k);
    b.pos[2] = mix(b.x.sz, b.x.dz, k);
    b.pos[1] = heightAt(b.x.wide) * (1 - k) + 9 * k * (1 - k);
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    const m = findWarning(w, b.x.m0);
    if (m) for (const u of units(w)) if (u.side === "hero" && covers(m, u.pos[0], u.pos[2])) hitHero(w, u, "flop");
    calmSign(w, b);
    go(b, "flop", TIME.flop);
    tell(w, "flop");
  },
  flop(w, b) {
    if (b.t < b.dur) return;
    b.x.sx = b.pos[0];
    b.x.sz = b.pos[2];
    b.x.sy = 0;
    go(b, "climb", TIME.climb);
    tell(w, "climb");
  },
  /** His long arm takes the tire, and off he goes to the end that is nearer. */
  climb(w, b) {
    if (b.t <= STEP * 1.5) {
      const h = headingOf(b.x.sx - HOOKS[b.x.hook], b.x.sz - BAR.z);
      if (Math.abs(wrap(h - b.x.e)) > Math.PI / 2 && b.stage < 3) b.x.e = wrap(b.x.e + Math.PI);
    }
    up(b, clamp(b.t / b.dur, 0, 1));
    if (b.t >= b.dur) hang(w, b);
  },
  over(w, b) {
    // Right round, twice, and the rope gets shorter. The circles stay below the bar, so that everybody sees them. Then down.
    const k = clamp(b.t / b.dur, 0, 1);
    const turn = k * LOOPS;
    const low = clamp((k - 0.8) / 0.2, 0, 1);
    const long = mix(b.x.wide, 2.1, Math.sqrt(clamp(k / 0.35, 0, 1)));
    const high = mix(heightAt(b.x.wide), HIGH, clamp(k / 0.25, 0, 1));
    const side = Math.cos(turn) * long * (1 - low);
    b.pos[0] = HOOKS[b.x.hook] + dirX(b.x.e) * side;
    b.pos[2] = BAR.z + dirZ(b.x.e) * side;
    b.pos[1] = mix(Math.max(1, high + Math.sin(turn) * long), KNOT, low);
    if (b.t < b.dur) return;
    calmSign(w, b);
    b.pos[0] = HOOKS[b.x.hook];
    b.pos[1] = KNOT;
    b.pos[2] = BAR.z;
    go(b, "knot", b.x.show ? 0.9 : mashes(w, b) ? 2 : TIME.knot + 4 * patience(b) + w.tune.dizzyMore);
    tell(w, "knot");
  },
  knot(w, b) {
    if (b.t < b.dur || coming(w) || b.x.show) return;
    loose(w, b);
  },
  hit(w, b) {
    if (b.stage === 3) b.pos[1] = KNOT * (1 - clamp((b.t - 0.7) / 0.25, 0, 1));
    if (b.t < b.dur) return;
    if (b.stage === 3) {
      go(b, "dizzy", 7 + 2 * patience(b) + Math.min(3, 1.5 * b.x.wakes) + w.tune.dizzyMore);
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
      return;
    }
    b.stage++;
    b.x.need = patience(b) > 0.4 ? 2 : NEED[b.stage - 1];
    b.x.jumps = 1;
    if (b.stage === 3) b.x.e = Math.PI / 2;
    loose(w, b);
  },
  free(w, b) {
    if (b.t < b.dur) return;
    if (b.stage === 3 && !b.x.hook) b.x.hook = 2;
    if (b.stage === 3) b.x.e = b.x.hook === 1 ? -Math.PI / 2 : Math.PI / 2;
    b.x.sx = b.pos[0];
    b.x.sz = b.pos[2];
    b.x.sy = b.pos[1];
    b.x.wide = wideOf(b);
    go(b, "climb", TIME.climb);
    tell(w, "climb");
  },
  dizzy(w, b) {
    const to: V3 = [b.pos[0], 0, b.pos[2]];
    keepOpen(w, to);
    pushOut(w.ground, to, 1);
    b.pos[0] += (to[0] - b.pos[0]) * 0.1;
    b.pos[2] += (to[2] - b.pos[2]) * 0.1;
    b.pos[1] = 0;
    stagger(w, b, 0.8, 1);
    if (b.t < b.dur) return;
    // A new rope is found quickly.
    b.x.wakes++;
    b.x.lost = 2;
    b.size = 1;
    tell(w, "wake");
    loose(w, b);
    // He was so nearly caught: one push is enough now.
    b.x.up = b.x.need - 1;
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** The middle of his circles, and how far he goes round. */
const HIGH = 3.1;
const LOOPS = Math.PI * 3.5;
/** He hangs head down, so his feet are up here and his crown is just above the ground. */
const KNOT = 3;
/** From where he is up to the end of his way. */
function up(b: Boss, k: number): void {
  const x = HOOKS[b.x.hook] + dirX(b.x.e) * b.x.wide;
  const z = BAR.z + dirZ(b.x.e) * b.x.wide;
  const s = k * k * (3 - 2 * k);
  b.pos[0] = mix(b.x.sx, x, s);
  b.pos[2] = mix(b.x.sz, z, s);
  b.pos[1] = mix(b.x.sy, heightAt(b.x.wide), s);
}
/** Whoever still stands on the strip is swept away as he comes by. */
function sweep(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  if (m) for (const u of units(w)) if (u.side === "hero" && flatDist(u.pos, b.pos) < TOUCH && covers(m, u.pos[0], u.pos[2])) hitHero(w, u, "sweep");
}

/** The show: the partner stands behind him and pushes. */
function demo(w: World): void {
  const b = boss(w);
  const u = partnerOf(w);
  // Without anybody there he is pushed by the end of `hang`.
  if (!u || w.state.ball.state !== "ready") return;
  w.shot.heading = headingOf(b.pos[0] - u.pos[0], b.pos[2] - u.pos[2]);
  kick(w, u);
  w.kick.at = BOSS;
}
/** The partner goes behind him and pushes once. He waits for that. */
function lesson(w: World, b: Boss): void {
  if (b.x.teach) {
    const u = teacherOf(w);
    if (!u) return void (b.x.teach = 0);
    if (b.act !== "hang" || !b.x.lit || b.t < 0.5 || !behind(b, u.pos[0], u.pos[2]) || flatDist(u.pos, b.pos) > BEHIND + 1.6) return;
    setAct(u, "kick", 0.25);
    tell(w, "teach");
    b.x.teach = 0;
    push(w, b);
    // It was a lesson, so the next one comes when it did not help.
    b.x.shows = Math.max(1, b.x.shows);
    return;
  }
  if (b.act === "hang" && b.x.lit && outer(b) && wantsLesson(w, b)) beginLesson(b);
}

const some: Spot[] = [];
const him = makeSpot(BOSS);
const solid: Bulk[] = [];
const body = makeBulk(0, 1.2);

export const swinger: BossRules = {
  intro: 6,
  progress: ["push", "over"],
  create(w, stage) {
    const hook = stage === 3 ? 2 : 0;
    const b: Boss = {
      id: "swinger", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: [0, 1].map((i) => ({ id: `place${i}`, pos: [0, 0, 0] as V3, heading: 0, act: "off", t: 0, dur: 0 })),
      x: { hook, e: Math.PI / 2, wide: WIDE.first, to: WIDE.first, up: 0, need: NEED[stage - 1], pushed: 0, lost: stage - 1, lit: 0, show: 1, dx: 0, dz: 0, sx: 0, sy: 0, sz: 0, turn: 0, m0: 0, miss: 0, jumps: 1, seen: 0, wakes: 0, prey: 0, told: 0, ease: 0, away: 0, ...aidX() },
    };
    // In the show one push is enough.
    if (!w.state.brief) b.x.up = b.x.need - 1;
    place(b, -b.x.wide);
    return b;
  },
  begin(w) {
    const b = boss(w);
    calmSign(w, b);
    b.x.show = 0;
    b.x.hook = b.stage === 3 ? 2 : 0;
    b.x.e = Math.PI / 2;
    b.x.pushed = b.x.lit = b.x.miss = 0;
    b.x.jumps = 1;
    b.pos[0] = HOOKS[b.x.hook];
    b.pos[1] = KNOT;
    b.pos[2] = BAR.z;
    b.x.up = b.x.told = b.x.teach = 0;
    go(b, "free", TIME.free);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    b.x.away = w.cheek.idle > BREAK.to ? 1 : 0;
    ACTS[b.act](w, b);
    // He looks where he flies, and at the hero otherwise.
    if (!GONE_AWAY.has(b.act) && b.act !== "look" && b.act !== "leap" && b.act !== "flop") {
      const a = active(w).pos;
      const goal = b.act === "swoosh" || b.act === "hop" ? wrap(b.x.e + Math.PI) : b.act === "hang" ? wrap(b.x.e + Math.PI) : headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
      b.heading = turnTo(b.heading, goal, 6 * STEP);
    }
    const on = !GONE_AWAY.has(b.act) && !LIES.has(b.act) && b.act !== "over" && b.act !== "hit" && b.act !== "enter";
    b.parts!.forEach((p, i) => {
      p.t += STEP;
      // In `round` the place is already where he will come to.
      const e = b.x.e;
      const one = b.stage === 2;
      if (b.act === "round" || (one && b.act === "swoosh")) b.x.e = wrap(e + b.x.turn);
      const mine = b.act === "swoosh" || b.act === "hop" ? 1 : 0;
      const act = !on || (one && i === 1) ? "off" : b.act === "hang" && b.x.lit && i === mine ? "lit" : "on";
      standAt(w, b, i === mine ? 1 : -1, p.pos);
      b.x.e = e;
      p.heading = headingOf(b.pos[0] - p.pos[0], b.pos[2] - p.pos[2]);
      if (act !== p.act) {
        p.act = act;
        p.t = 0;
      }
    });
    if (w.state.phase === "boss") lesson(w, b);
    // The ball climbs up to him.
    const ball = w.state.ball;
    if (coming(w) && b.pos[1] > 0.3) {
      const d = flatDist(ball.pos, b.pos);
      ball.pos[1] += ((b.act === "knot" ? 1.3 : b.pos[1] + 0.9) - ball.pos[1]) * Math.min(1, (19 * STEP) / Math.max(0.4, d));
    }
    b.solid = b.act === "knot" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.show || !(b.act === "knot" || (b.act === "hang" && b.x.lit))) return some;
    const a = active(w).pos;
    him.x = b.pos[0];
    him.z = b.pos[2];
    him.r = 1.3;
    him.sure = b.act === "knot" || behind(b, a[0], a[2]);
    some.push(him);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (b.act !== "knot" && b.act !== "dizzy" && b.act !== "flop") return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (GONE_AWAY.has(b.act) || b.x.seen === w.kick.id || b.act === "hit" || b.act === "dizzy" || b.act === "over" || b.act === "leap") return null;
    if (distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > 1.4) return null;
    // He flies over a ball that was not meant for him.
    if (w.kick.at !== BOSS && b.act !== "knot" && b.pos[1] > 1.9) {
      // From the front it rolls through below him, and he laughs.
      if (b.act === "hang" && b.x.lit) {
        b.x.seen = w.kick.id;
        tell(w, "against");
      }
      return null;
    }
    b.x.seen = w.kick.id;
    if (b.act === "knot") {
      hurt(w, b);
      return "hit";
    }
    if (b.act === "flop") {
      tell(w, "pat");
      say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
      return "blocked";
    }
    const d = hyp(tx - x, tz - z) || 1;
    const from = (-(tx - x) * dirX(b.x.e) - (tz - z) * dirZ(b.x.e)) / d > SIDE;
    const good = kicked(w, b, from);
    if (good) say(w, { type: "ballHit", unit: BOSS, pos: [b.pos[0], b.pos[1] + 0.9, b.pos[2]], row: 0 });
    else say(w, { type: "ballBlocked", pos: [tx, Math.max(0.45, w.state.ball.pos[1]), tz], why: "wall" });
    return good ? "hit" : "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    if (b.x.show || (aimed !== BOSS && hyp(b.pos[0] - x, b.pos[2] - z) > r + 0.6)) return false;
    if (b.act === "knot") {
      hurt(w, b);
      return true;
    }
    if (b.act !== "hang" || !b.x.lit) return false;
    const a = active(w).pos;
    const good = kicked(w, b, behind(b, a[0], a[2]));
    if (good) say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
    return good;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** In the show and in a lesson the partner stands behind him. */
  across(w, u) {
    const b = boss(w);
    if ((!b.x.teach && !(b.x.show && !w.state.brief)) || u.id !== w.state.partner) return null;
    // In the show he comes to the right end.
    const e = b.x.show ? Math.PI / 2 : b.x.e;
    const far = b.x.wide + BEHIND;
    return [HOOKS[b.x.hook] + dirX(e) * far, 0, BAR.z + dirZ(e) * far + (b.x.show ? 0.8 : 0)];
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
    const a = active(w);
    if (b.act === "knot") return { hint: canKick(a) ? "kick" : "stick", at: b.pos };
    if (!["hang", "swoosh", "round", "hop", "climb"].includes(b.act)) return null;
    if (b.act === "hang" && b.x.lit && w.state.target === BOSS && behind(b, a.pos[0], a.pos[2])) return { hint: "push", at: b.pos };
    const near = b.parts!.filter((p) => p.act !== "off").reduce((p, q) => (flatDist(p.pos, a.pos) <= flatDist(q.pos, a.pos) ? p : q));
    return flatDist(near.pos, a.pos) > 2.6 ? { hint: "behind", at: near.pos } : null;
  },
};
