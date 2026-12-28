/**
 * The Big Bang. He begins as a dot with a huge voice, and each time somebody hits him he bursts and is larger than before. He has blown the pictures of the museum to bits. In each round a piece of an old one
 * falls down beside him, and what helped in that picture helps here too: 1. the painting: light both lanterns. 2. the pop-up book: pull the tab when he stands on the card. 3. the crayon wall: run over the black scribbles
 * until the three stars below them shine. Each time he is dazed then: kick him. In the end he is as large as a house and out of breath, and all heroes push: each kick lets out some air, until he is a dot again.
 *
 * SIZE. See SIZE in bigbang-places.ts: 1 is 2 m high. `pos` is where he stands, pos[1] his height above the ground.
 *
 * ACTS (boss.act). `dur` is the full length, 0 open-ended.
 *   enter 1.5    the dot hops into the middle and shouts. In the show (x.show 1): then burst 1.6, still 0.7 (the partner kicks the second lantern), caught, stun 0.7. Nobody can be hurt
 *   burst 2.1    one big soft bang: he grows to the size of this round, the old piece is blown away. The next one lands after his first attack
 *   roam         he stomps about and brags
 *   breathe 1.7+ WARNING: he sucks in air and swells, the strip lies there. shout 0.8: his voice rolls down the strip
 *   crouch 1.7+  WARNING: he ducks, the ring lies there. jump 0.75, thud 0.9: he sits there
 *   pose 4.6+    round 2: he stands on the card and shows off. PULL THE TAB NOW
 *   laugh 0.8    a kick or a pull that does not count
 *   caught 1.3   it worked: the light of both lanterns, the card that springs up, the lines from star to star
 *   stun 6+      KICK HERE. hurt 0.9: he was hit
 *   free 0.8     nobody kicked him, or after the entrance: he shakes himself
 *   huge         the end: x.air 4 to 1 kicks are left. He sways and cannot hurt anybody. puff 0.9: one was a hit, and he shrinks. swell 0.9: nobody kicked for long, and he takes a breath
 *   dizzy        a dot again: he can be lifted. Then carried, flying, jailed 3.2
 *
 * PARTS. 0, 1 "lamp0", "lamp1", 2 "tab" (the card belongs to it), 3 to 5 "star0" to "star2". act: "off" (not there), "land" 1.1 (it falls from the sky), "blown" 0.8 (it flies away), and
 *   lamp: "dark", "lit" (`t` of `dur`, then it goes out), "sputter" 0.7 (only hammered). tab: "rest", "now" (a pull counts), "up" (he was thrown up), "snap" 0.9 (only hammered). star: "dark", "lit".
 *
 * NUMBERS (boss.x): piece (which piece is there: 1 to 3, 0 none), air, rub0 to rub2 (0 to 1, so much of a scribble is gone), show, teach, dx, dz (where a jump or a shout goes), sx, sz, from and to (sizes while he grows or shrinks), m0 (his warning), grow (0 to 1: how much of the sky is there again, for the picture).
 *    Own memory: gx, gz, ease, away, turn (which attack is next), next (attacks until he poses), wakes, prey, told, seen, wait (the piece that falls after his next attack), and those of aid.ts.
 *
 * EVENTS { type: "boss", what }: rise, dot (he shouts), burst, land (a piece is there), roam, breathe, shout, crouch, jump, thud, pose, lamp (lit), out (a lantern goes out), sputter, tab (it counted), snap, rub (a scribble gets thinner), star (one shines), caught, stun, hurt,
 *   giggle (a kick that does nothing), free, huge, puff, swell, full (he can be lifted), wake, teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { canKick, kick } from "../ball.ts";
import { hitHero } from "../caught.ts";
import { fitOnes } from "../cheek.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, mix, turnTo } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, units, type World } from "../world.ts";
import { BALL_R, CARD, HEART, LAMPS, RING, SIZE, STARS, STAR_R, TAB } from "./bigbang-places.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";

const TIME = { enter: 1.5, still: 0.7, burst: 2.1, warn: 1.7, shout: 0.8, jump: 0.75, thud: 0.9, laugh: 0.8, caught: 1.3, hurt: 0.9, free: 0.8, puff: 0.9, swell: 0.9, land: 1.1, blown: 0.8, sputter: 0.7, snap: 0.9 };
const STUN = { long: 6, more: 4, mash: 2 };
/** So long a lantern burns, and longer for whoever tries in vain. */
const BURN = { long: 15, more: 12 };
const POSE = { long: 4.6, more: 3.4 };
/** So many meters have to be run on a scribble. */
const RUB = { way: 6.5, least: 4 };
const SHOUT = { long: 13, wide: 3 };
const HIT = [1.9, 2.4, 2.9];
const WALK = [2.6, 2.3, 2.1];
/** So long he waits in the end until he takes a new breath. */
const WAIT = { long: 8, more: 8 };
const AIR = 4;
const EASY = { from: 14, to: 45 };
const MASH = 4.4;
const BREAK = { from: 8, to: 18 };
const LAMP = 0;
const TABS = 2;
const STAR = 3;

const boss = (w: World) => w.state.boss!;
const GONE_AWAY = new Set(["carried", "flying", "jailed"]);
/** He stands on his feet and nothing has got him yet. */
const FREE = new Set(["roam", "breathe", "shout", "crouch", "pose", "laugh", "free", "thud"]);
type Part = NonNullable<Boss["parts"]>[number];

function go(b: Boss | Part, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
/** 0 to 1: how much time he gives. It grows while somebody tries in vain. Whoever does not play at all gets none. */
const patience = (b: Boss) => (b.x.away ? 0 : Math.max(b.x.ease, clamp((b.x.vain - EASY.from) / (EASY.to - EASY.from), 0, 1)));
const mashes = (w: World, b: Boss) => w.cheek.vain >= MASH || hammers(b);
const coming = (w: World) => w.state.ball.state === "flying" && w.kick.at === BOSS;
const fullSize = (b: Boss) => SIZE.stage[b.stage - 1];
function on(w: World, b: Boss): void {
  b.x.ease = patience(b) * 0.85;
  if (!b.x.show) gotOn(b);
  void w;
}
function calmSign(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- The pieces of the old pictures

const mine = (b: Boss, piece: number): Part[] => (piece === 1 ? b.parts!.slice(LAMP, 2) : piece === 2 ? [b.parts![TABS]] : piece === 3 ? b.parts!.slice(STAR, 6) : []);
/** Everything that lies there is blown away, and piece n falls down. */
function bring(w: World, b: Boss, n: number): void {
  for (const p of b.parts!) if (p.act !== "off" && p.act !== "blown") go(p, "blown", TIME.blown);
  mine(b, n).forEach((p, i) => {
    go(p, "land", TIME.land);
    p.t = -0.18 * i;
  });
  b.x.piece = n;
  b.x.rub0 = b.x.rub1 = b.x.rub2 = 0;
  if (n) tell(w, "land", mine(b, n)[0].pos);
}
function stepPart(w: World, b: Boss, p: Part, i: number): void {
  p.t += STEP;
  if (!p.dur || p.t < p.dur) return;
  if (p.act === "land") go(p, i === TABS ? "rest" : "dark");
  else if (p.act === "blown") go(p, "off");
  else if (p.act === "sputter") go(p, "dark");
  else if (p.act === "snap") go(p, "rest");
  else if (p.act === "lit" && i < TABS) {
    // While he is caught nothing goes out.
    if (!FREE.has(b.act)) return;
    go(p, "dark");
    tell(w, "out", p.pos);
  }
}
function light(w: World, b: Boss, i: number): boolean {
  const p = b.parts![i];
  if (p.act !== "dark") return false;
  if (!b.x.show && mashes(w, b)) {
    go(p, "sputter", TIME.sputter);
    tell(w, "sputter", p.pos);
    return true;
  }
  on(w, b);
  go(p, "lit", BURN.long + BURN.more * patience(b));
  tell(w, "lamp", p.pos);
  return true;
}
/** Whoever runs over a scribble rubs it out. */
function rub(w: World, b: Boss): void {
  if (b.x.piece !== 3 || w.state.phase !== "boss") return;
  const a = active(w);
  const far = hyp(a.vel[0], a.vel[2]) * STEP;
  STARS.forEach((s, i) => {
    const p = b.parts![STAR + i];
    if (p.act !== "dark" || far < 0.02 || hyp(a.pos[0] - s[0], a.pos[2] - s[2]) > STAR_R) return;
    scrape(w, b, i, far / mix(RUB.way, RUB.least, patience(b)));
  });
}
function scrape(w: World, b: Boss, i: number, much: number): void {
  const key = `rub${i}`;
  const was = b.x[key];
  const p = b.parts![STAR + i];
  b.x[key] = Math.min(1, was + much);
  if (Math.floor(was * 5) !== Math.floor(b.x[key] * 5)) tell(w, "rub", p.pos);
  if (b.x[key] < 1) return;
  on(w, b);
  go(p, "lit");
  tell(w, "star", p.pos);
}
/** Has the piece done its work? */
const ready = (b: Boss) => b.x.piece !== 2 && mine(b, b.x.piece).length > 0 && mine(b, b.x.piece).every((p) => p.act === "lit");
const onCard = (b: Boss) => Math.abs(b.pos[0] - CARD.x) < CARD.w / 2 && Math.abs(b.pos[2] - CARD.z) < CARD.d / 2;

function capture(w: World, b: Boss): void {
  calmSign(w, b);
  b.x.sx = b.pos[0];
  b.x.sz = b.pos[2];
  b.x.wakes = 0;
  go(b, "caught", b.x.show ? 0.9 : TIME.caught);
  tell(w, "caught");
}
function hurt(w: World, b: Boss): void {
  on(w, b);
  go(b, "hurt", TIME.hurt);
  say(w, { type: "ballHit", unit: BOSS, pos: [b.pos[0], b.pos[1] + b.size, b.pos[2]], row: 0 });
  tell(w, "hurt");
}
function burst(w: World, b: Boss, to: number, piece: number): void {
  b.x.from = b.size;
  b.x.to = to;
  go(b, "burst", b.x.show ? 1.6 : TIME.burst);
  b.x.told = 0;
  b.x.gx = piece;
}
function puff(w: World, b: Boss): void {
  on(w, b);
  b.x.air--;
  b.x.from = b.size;
  b.x.to = b.x.air > 0 ? SIZE.puff[b.x.air] : SIZE.dot;
  go(b, "puff", TIME.puff);
  say(w, { type: "ballHit", unit: BOSS, pos: [b.pos[0], b.size, b.pos[2]], row: 0 });
  tell(w, "puff");
}

// --- His attacks

function roam(w: World, b: Boss): void {
  go(b, "roam", (w.tune.bossRest * (0.8 + 0.35 * w.rnd())) + patience(b) * 1.2);
  const a = active(w).pos;
  // Somewhere beside the hero, not on him, and not far away.
  const h = headingOf(b.pos[0] - a[0], b.pos[2] - a[2]) + w.rnd.range(-0.9, 0.9);
  const far = w.rnd.range(5.5, 8);
  b.x.gx = clamp(a[0] + dirX(h) * far, -9, 9);
  b.x.gz = clamp(a[2] + dirZ(h) * far, -8, 9);
}
/** So long nobody has touched anything. Watching the show is not idle. */
const idle = (w: World) => Math.min(w.cheek.idle, w.state.phaseT);
/** Not while the player has put the tablet down, and seldom while few are left or the played one is in danger. */
function strikes(w: World, b: Boss): boolean {
  if (b.x.teach || w.state.warnings.length || (idle(w) > BREAK.from && idle(w) < BREAK.to)) return false;
  return !((active(w).cracked || fitOnes(w) < 3) && w.rnd() < 0.6);
}
function attack(w: World, b: Boss): void {
  const u = bossPrey(w);
  const dur = Math.max(TIME.warn, w.tune.bossWarn + 0.1) + 0.8 * patience(b);
  b.x.prey = u.id;
  b.x.turn++;
  const jumps = b.stage === 1 || (b.stage === 3 && b.x.turn % 2 === 1);
  if (jumps) {
    go(b, "crouch", dur);
    b.x.m0 = warnRing(w, u.pos[0], u.pos[2], HIT[b.stage - 1], dur).id;
  } else {
    go(b, "breathe", dur);
    b.x.m0 = warnLine(w, b.pos, u.pos[0], u.pos[2], SHOUT.wide, dur).id;
  }
  aim(w, b);
  tell(w, b.act);
}
/** The sign follows the one he means, and lies still at the end. */
function aim(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  const u = w.byId.get(b.x.prey) ?? active(w);
  if (!m) return;
  const h = headingOf(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]);
  b.heading = turnTo(b.heading, h, 7 * STEP);
  if (m.shape.kind === "ring") {
    const p: V3 = [u.pos[0], 0, u.pos[2]];
    keepOpen(w, p);
    pushOut(w.ground, p, 1);
    b.x.dx = m.pos[0] = p[0];
    b.x.dz = m.pos[2] = p[2];
    return;
  }
  b.x.dx = m.shape.to[0] = b.pos[0] + dirX(h) * SHOUT.long;
  b.x.dz = m.shape.to[2] = b.pos[2] + dirZ(h) * SHOUT.long;
}
function strike(w: World, b: Boss, why: string, reach = Infinity): void {
  const m = findWarning(w, b.x.m0);
  if (m) for (const u of units(w)) if (u.side === "hero" && flatDist(u.pos, b.pos) < reach && covers(m, u.pos[0], u.pos[2])) hitHero(w, u, why);
}
/** What he does after an attack or a laugh. */
function next(w: World, b: Boss): void {
  // After his first attack in a new round the next piece falls down.
  if (b.x.wait && b.act !== "burst") {
    bring(w, b, b.x.wait);
    b.x.wait = 0;
  }
  roam(w, b);
  if (b.x.wait) b.dur = 0.5;
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    b.pos[1] = Math.abs(Math.sin((b.t / b.dur) * Math.PI * 3)) * 0.7;
    if (b.t > 0.55 && !b.x.told && !w.state.brief) {
      b.x.told = 1;
      tell(w, "dot");
    }
    // After a loss that is his whole entrance.
    if (b.t < b.dur || w.state.brief) return;
    b.pos[1] = 0;
    burst(w, b, SIZE.stage[0], 1);
  },
  burst(w, b) {
    const k = clamp((b.t - 0.45) / 0.55, 0, 1);
    // First he draws himself together, then out it comes.
    const small = b.x.from * (1 - 0.3 * clamp(b.t / 0.45, 0, 1));
    b.size = mix(small, b.x.to, k <= 0 ? 0 : 1 - Math.exp(-5 * k) * Math.cos(k * 9));
    b.pos[1] = 0.8 * Math.sin(Math.PI * clamp((b.t - 0.45) / 0.9, 0, 1));
    if (b.t > 0.45 && !b.x.told) {
      b.x.told = 1;
      tell(w, "burst");
      // In the show, and for whoever finds it hard, the next piece comes at once. Else he attacks first.
      const now = b.x.show || patience(b) > 0.3;
      b.x.wait = now ? 0 : b.x.gx;
      bring(w, b, now ? b.x.gx : 0);
      b.x.grow = b.x.air ? 1 : b.stage / 4;
    }
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    b.size = b.x.to;
    if (b.x.show) {
      // In the show one lantern burns already.
      go(b.parts![LAMP], "lit", 99);
      tell(w, "lamp", LAMPS[0] as V3);
      go(b, "still", TIME.still);
    } else if (b.x.air) {
      go(b, "huge", WAIT.long);
      tell(w, "huge");
      gather(w, b);
    } else next(w, b);
  },
  still(w, b) {
    if (b.t > 0.25 && !b.x.dx) {
      b.x.dx = 1;
      demo(w, b);
    }
    // Without a partner it lights by itself.
    if (b.t >= b.dur && b.parts![1].act === "dark") light(w, b, 1);
  },
  roam(w, b) {
    const posing = b.x.piece === 2 && b.x.next <= 0;
    if (posing) {
      glide(w, b, CARD.x, CARD.z, WALK[1] * 1.5, 0.3, 0.6);
      if (hyp(b.pos[0] - CARD.x, b.pos[2] - CARD.z) < 0.6 && b.parts![TABS].act === "rest") {
        b.x.next = 1;
        go(b, "pose", POSE.long + POSE.more * patience(b));
        go(b.parts![TABS], "now");
        tell(w, "pose");
        return;
      }
      if (b.t < 9) return;
    } else glide(w, b, b.x.gx, b.x.gz, WALK[b.stage - 1], 0.4, BALL_R * b.size);
    if (b.t < b.dur || GONE_AWAY.has(b.act)) return;
    if (!strikes(w, b)) return void next(w, b);
    b.x.next--;
    attack(w, b);
  },
  pose(w, b) {
    b.pos[0] += (CARD.x - b.pos[0]) * 0.05;
    b.pos[2] += (CARD.z - b.pos[2]) * 0.05;
    if (b.t < b.dur || (b.x.teach && teacherOf(w) && b.t < b.dur + 4)) return;
    if (b.parts![TABS].act === "now") go(b.parts![TABS], "rest");
    next(w, b);
  },
  breathe(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.3) aim(w, b);
    if (b.t < b.dur) return;
    go(b, "shout", TIME.shout);
    tell(w, "shout");
  },
  shout(w, b) {
    // His voice rolls down the strip, faster than anybody runs.
    strike(w, b, "shout", (b.t / 0.4) * SHOUT.long + 1);
    if (b.t > 0.45) calmSign(w, b);
    if (b.t >= b.dur) next(w, b);
  },
  crouch(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.3) aim(w, b);
    if (b.t < b.dur) return;
    b.x.sx = b.pos[0];
    b.x.sz = b.pos[2];
    go(b, "jump", TIME.jump);
    tell(w, "jump");
  },
  jump(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[0] = mix(b.x.sx, b.x.dx, k);
    b.pos[2] = mix(b.x.sz, b.x.dz, k);
    b.pos[1] = 14 * k * (1 - k);
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    strike(w, b, "thud");
    calmSign(w, b);
    go(b, "thud", TIME.thud);
    tell(w, "thud");
  },
  thud(w, b) {
    if (b.t >= b.dur) next(w, b);
  },
  laugh(w, b) {
    if (b.t >= b.dur) next(w, b);
  },
  caught(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    if (b.x.piece === 3) {
      // The lines from star to star pull him into the middle.
      const s = k * k * (3 - 2 * k);
      b.pos[0] = mix(b.x.sx, HEART[0], s);
      b.pos[2] = mix(b.x.sz, HEART[2], s);
      b.pos[1] = 1.2 * Math.sin(Math.PI * k);
    } else if (b.x.piece === 2) b.pos[1] = k < 0.75 ? 13 * (k / 0.75) * (1 - k / 0.75) : 0;
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    go(b, "stun", b.x.show ? 0.7 : mashes(w, b) ? STUN.mash : STUN.long + STUN.more * patience(b) + w.tune.dizzyMore);
    tell(w, "stun");
  },
  stun(w, b) {
    if (b.t < b.dur || coming(w) || b.x.show) return;
    // He was so nearly caught: only the last part of the trick has to be done again.
    if (b.x.piece === 1) go(b.parts![1], "dark");
    if (b.x.piece === 2) {
      go(b.parts![TABS], "rest");
      b.x.next = 0;
    }
    if (b.x.piece === 3) {
      b.x.rub2 = 0.4;
      go(b.parts![STAR + 2], "dark");
    }
    if (b.x.piece === 1) b.parts![0].t = Math.min(b.parts![0].t, 2);
    go(b, "free", TIME.free);
    tell(w, "free");
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      b.x.next = 1;
      burst(w, b, fullSize(b), b.stage);
      return;
    }
    b.x.air = AIR;
    burst(w, b, SIZE.puff[AIR], 0);
  },
  free(w, b) {
    if (b.t >= b.dur) next(w, b);
  },
  huge(w, b) {
    toMiddle(w, b);
    if (b.t < b.dur + WAIT.more * patience(b) || coming(w)) return;
    if (b.x.air >= AIR) {
      b.t = 0;
      return;
    }
    b.x.air++;
    b.x.from = b.size;
    b.x.to = SIZE.puff[b.x.air];
    go(b, "swell", TIME.swell);
    tell(w, "swell");
  },
  swell(w, b) {
    b.size = mix(b.x.from, b.x.to, clamp(b.t / b.dur, 0, 1));
    if (b.t >= b.dur) go(b, "huge", WAIT.long);
  },
  puff(w, b) {
    const k = clamp(b.t / (b.dur * 0.8), 0, 1);
    b.size = mix(b.x.from, b.x.to, 1 - Math.exp(-4.5 * k) * Math.cos(k * 8) * (1 - k));
    toMiddle(w, b);
    if (b.t < b.dur) return;
    b.size = b.x.to;
    if (b.x.air > 0) {
      go(b, "huge", WAIT.long);
      return;
    }
    go(b, "dizzy", 8 + 2 * patience(b) + Math.min(3, 1.5 * b.x.wakes) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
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
    // One breath, and he is a little larger again.
    b.x.wakes++;
    b.x.air = 1;
    b.x.from = b.size;
    b.x.to = SIZE.puff[1];
    go(b, "swell", TIME.swell);
    tell(w, "wake");
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** As large as he is now, he needs the middle. */
function toMiddle(w: World, b: Boss): void {
  void w;
  const d = hyp(b.pos[0] - HEART[0], b.pos[2] - HEART[2]);
  if (d < 0.1) return;
  const step = Math.min(d, 2.4 * STEP) / d;
  b.pos[0] += (HEART[0] - b.pos[0]) * step;
  b.pos[2] += (HEART[2] - b.pos[2]) * step;
}

// --- Everybody helps

/** The seats of the crowd at the edge, while it stands around him, and the seat numbers in the order in which they go round. */
const home = new WeakMap<World, { seats: V3[]; order: number[] }>();
function gather(w: World, b: Boss): void {
  if (home.has(w)) return;
  // Everybody keeps his own direction, so nobody runs through him or through the others.
  const from = (u: { pos: V3 }) => (headingOf(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]) + Math.PI * 3) % (Math.PI * 2);
  const order = units(w).filter((u) => u.role === "cheerer" && u.mind.seat >= 0).sort((p, q) => from(p) - from(q)).map((u) => u.mind.seat);
  home.set(w, { seats: w.seats, order });
  w.seats = w.seats.map((p) => at(p));
}
/** They close in while he shrinks. The side toward the camera stays free. */
function ring(w: World, b: Boss): void {
  const old = home.get(w);
  if (!old) return;
  if (GONE_AWAY.has(b.act)) {
    w.seats = old.seats;
    home.delete(w);
    return;
  }
  const push = b.act === "puff" ? 0.5 * Math.sin(Math.PI * clamp(b.t / 0.4, 0, 1)) : 0;
  const near = BALL_R * b.size + RING.gap + (b.act === "dizzy" ? 1.6 : 0) - push;
  const arc = Math.PI * 2 - RING.open * 2;
  const many = old.order.length;
  const rows = Math.max(1, Math.ceil((many * 1.1) / (arc * (near + 1))));
  old.order.forEach((n, i) => {
    const seat = w.seats[n];
    const h = Math.PI + RING.open + ((i + 0.5) / many) * arc;
    const r = near + (i % rows) * 1.25;
    seat[0] = b.pos[0] + dirX(h) * r;
    seat[2] = b.pos[2] + dirZ(h) * r;
  });
  for (const u of units(w)) if (u.role === "cheerer" && flatDist(u.pos, b.pos) < BALL_R * b.size + 5.5) u.heading = headingOf(b.pos[0] - u.pos[0], b.pos[2] - u.pos[2]);
}

/** The show: the partner kicks the second lantern. */
function demo(w: World, b: Boss): void {
  const u = partnerOf(w);
  if (!u || w.state.ball.state !== "ready") return;
  const p = b.parts![1].pos;
  w.shot.heading = headingOf(p[0] - u.pos[0], p[2] - u.pos[2]);
  kick(w, u);
  w.kick.at = -3;
}
/** Where the partner goes for a lesson, and what he does there. */
function task(b: Boss): { pos: V3; near: number; done(w: World): void } | null {
  if (b.x.piece === 1) {
    const i = [1, 0].find((n) => b.parts![n].act === "dark");
    return i === undefined ? null : { pos: LAMPS[i] as V3, near: 2.6, done: (w) => void light(w, b, i) };
  }
  if (b.x.piece === 2) return { pos: TAB, near: 1.5, done: (w) => void pullTab(w, b) };
  const i = [2, 1, 0].find((n) => b.parts![STAR + n]?.act === "dark");
  return b.x.piece !== 3 || i === undefined ? null : { pos: STARS[i] as V3, near: 1, done: (w) => scrape(w, b, i, 1) };
}
function lesson(w: World, b: Boss): void {
  if (b.x.teach) {
    const u = teacherOf(w);
    const t = task(b);
    if (!u || !t || !FREE.has(b.act)) return void (b.x.teach = 0);
    if (flatDist(u.pos, t.pos) > t.near || (b.x.piece === 2 && b.parts![TABS].act !== "now")) return;
    setAct(u, b.x.piece === 1 ? "kick" : "cheer", 0.4);
    tell(w, "teach", t.pos);
    const shows = b.x.shows;
    t.done(w);
    b.x.teach = 0;
    // It was a lesson, so the next one comes soon when it did not help.
    b.x.shows = Math.max(1, shows);
    return;
  }
  if (FREE.has(b.act) && task(b) && (b.x.piece !== 2 || b.act === "pose") && wantsLesson(w, b)) beginLesson(b);
}
function pullTab(w: World, b: Boss): boolean {
  const p = b.parts![TABS];
  if (p.act === "now" && onCard(b) && (b.x.teach || !mashes(w, b))) {
    on(w, b);
    go(p, "up");
    tell(w, "tab", p.pos);
    capture(w, b);
    return true;
  }
  go(p, "snap", TIME.snap);
  tell(w, "snap", p.pos);
  if (b.act === "pose") {
    go(b, "laugh", TIME.laugh);
    b.x.next = 0;
  }
  return false;
}

const some: Spot[] = [];
const him = makeSpot(BOSS);
const lamps = [makeSpot(-2), makeSpot(-3)];
const solid: Bulk[] = [];
const body = makeBulk(0, 1);
const posts = [makeBulk(0, 0.9), makeBulk(0, 0.9)];

export const bigbang: BossRules = {
  intro: 6,
  progress: ["lamp", "tab", "rub", "star", "puff"],
  create(w, stage) {
    const parts = [...LAMPS.map((p, i) => [`lamp${i}`, p] as const), ["tab", TAB] as const, ...STARS.map((p, i) => [`star${i}`, p] as const)];
    const b: Boss = {
      id: "bigbang", pos: [HEART[0], 0, HEART[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: w.state.brief ? SIZE.stage[stage - 1] : SIZE.dot, solid: 0,
      parts: parts.map(([id, p]) => ({ id, pos: at(p as V3), heading: 0, act: "off", t: 0, dur: 0 })),
      x: { piece: 0, air: 0, rub0: 0, rub1: 0, rub2: 0, show: 1, dx: 0, dz: 0, sx: 0, sz: 0, from: 1, to: 1, m0: 0, grow: w.state.brief ? stage / 4 : 0, gx: 0, gz: 0, ease: 0, away: 0, turn: 0, next: 1, wakes: 0, prey: 0, told: 0, seen: 0, wait: 0, ...aidX() },
    };
    // After a loss the piece of this round falls down while he hops in.
    if (w.state.brief) {
      b.x.piece = stage;
      for (const p of mine(b, stage)) go(p, "land", TIME.land);
    }
    return b;
  },
  begin(w) {
    const b = boss(w);
    calmSign(w, b);
    b.x.show = b.x.told = b.x.teach = 0;
    b.x.air = b.x.dx = b.x.dz = 0;
    b.x.next = 1;
    b.pos[1] = 0;
    b.size = fullSize(b);
    b.x.grow = b.stage / 4;
    // The lanterns of the show stay, and both are dark again.
    for (const p of b.parts!) go(p, "off");
    for (const p of mine(b, b.stage)) go(p, b.stage === 2 ? "rest" : "dark");
    b.x.piece = b.stage;
    b.x.wait = 0;
    b.x.rub0 = b.x.rub1 = b.x.rub2 = 0;
    go(b, "free", TIME.free);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    b.x.away = idle(w) > BREAK.to ? 1 : 0;
    b.parts!.forEach((p, i) => stepPart(w, b, p, i));
    rub(w, b);
    if (ready(b) && (FREE.has(b.act) || b.act === "still")) capture(w, b);
    ACTS[b.act](w, b);
    ring(w, b);
    if (["roam", "enter", "still", "burst", "pose", "laugh", "free", "huge", "puff", "stun"].includes(b.act)) {
      const a = active(w).pos;
      const goal = b.x.show || b.act === "enter" || b.act === "burst" ? Math.PI : headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
      b.heading = turnTo(b.heading, goal, 5 * STEP);
    }
    if (w.state.phase === "boss") lesson(w, b);
    // The ball climbs up to him.
    const ball = w.state.ball;
    if (coming(w) && b.size > 0.6) {
      const d = flatDist(ball.pos, b.pos) - BALL_R * b.size;
      ball.pos[1] += (b.pos[1] + b.size * 0.8 - ball.pos[1]) * Math.min(1, (19 * STEP) / Math.max(0.4, d));
    }
    b.solid = b.act === "stun" || b.act === "huge" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.show) return some;
    if (b.act === "stun" || b.act === "huge") {
      him.x = b.pos[0];
      him.z = b.pos[2];
      him.r = BALL_R * b.size + 0.2;
      some.push(him);
      return some;
    }
    if (b.x.piece === 1 && FREE.has(b.act)) lamps.forEach((l, i) => {
      if (b.parts![i].act !== "dark") return;
      l.x = LAMPS[i][0];
      l.z = LAMPS[i][2];
      l.r = 0.7;
      // The thumb says which one.
      l.pick = true;
      some.push(l);
    });
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!GONE_AWAY.has(b.act) && b.pos[1] < 1 && b.act !== "enter") {
      body.x = b.pos[0];
      body.z = b.pos[2];
      body.front = body.back = Math.max(0.95, BALL_R * b.size + 0.1);
      solid.push(body);
    }
    if (b.x.piece === 1) posts.forEach((p, i) => {
      if (b.parts![i].act === "land" || b.parts![i].act === "blown") return;
      p.x = LAMPS[i][0];
      p.z = LAMPS[i][2];
      solid.push(p);
    });
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.seen === w.kick.id) return null;
    if (b.x.piece === 1) for (const i of [0, 1]) {
      if (b.parts![i].act !== "dark" || distToLine(LAMPS[i][0], LAMPS[i][2], x, z, tx, tz) > 0.95) continue;
      b.x.seen = w.kick.id;
      light(w, b, i);
      say(w, { type: "ballBounce", pos: [LAMPS[i][0], 1.4, LAMPS[i][2]] });
      return "hit";
    }
    if (b.x.show || GONE_AWAY.has(b.act) || b.act === "hurt" || b.act === "dizzy" || b.act === "burst" || b.act === "caught" || b.pos[1] > 1.4) return null;
    if (distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > BALL_R * b.size + 0.4) return null;
    b.x.seen = w.kick.id;
    if (b.act === "stun") {
      hurt(w, b);
      return "hit";
    }
    if (b.act === "huge") {
      puff(w, b);
      return "hit";
    }
    tell(w, "giggle");
    say(w, { type: "ballBlocked", pos: [tx, Math.max(0.45, w.state.ball.pos[1]), tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    if (b.x.show) return false;
    if (b.x.piece === 1) for (const i of [0, 1]) if (b.parts![i].act === "dark" && (aimed === -2 - i || hyp(LAMPS[i][0] - x, LAMPS[i][2] - z) < r + 0.4)) return light(w, b, i);
    if (aimed !== BOSS && hyp(b.pos[0] - x, b.pos[2] - z) > r + BALL_R * b.size) return false;
    if (b.act === "stun") hurt(w, b);
    else if (b.act === "huge") puff(w, b);
    else return false;
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    const tab = b.parts![TABS].act;
    // The tab lies flat while he is not there, and no hand gets hold of it.
    return !b.x.show && tab === "now" && b.x.piece === 2 && hyp(TAB[0] - x, TAB[2] - z) < reach ? -2 - TABS : null;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : boss(w).parts![-2 - id].pos),
  turn(w, id, heading) {
    if (id === BOSS) boss(w).heading = heading;
  },
  pull(w, id) {
    if (id !== -2 - TABS) return false;
    pullTab(w, boss(w));
    return true;
  },
  show(w) {
    const b = boss(w);
    return b.x.piece === 2 && !GONE_AWAY.has(b.act) ? [TAB] : [];
  },
  /** In the show the partner stands before the second lantern. In a lesson he goes where the trick is. */
  across(w, u) {
    const b = boss(w);
    if (u.id !== w.state.partner) return null;
    if (b.x.show) return w.state.brief ? null : [LAMPS[1][0] - 1.2, 0, LAMPS[1][2] + 4.5];
    const t = b.x.teach ? task(b) : null;
    return t ? [t.pos[0] + (b.x.piece === 1 ? -Math.sign(t.pos[0]) * 1.4 : 0), 0, t.pos[2] + (b.x.piece === 3 ? 0 : 1)] : null;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 3.2);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.x.show) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    const a = active(w);
    if (b.act === "huge") return { hint: "push", at: b.pos };
    if (b.act === "stun") return { hint: canKick(a) ? "kick" : "stick", at: b.pos };
    if (!FREE.has(b.act)) return null;
    const near = (list: readonly Part[]) => list.reduce((p, q) => (flatDist(p.pos, a.pos) <= flatDist(q.pos, a.pos) ? p : q));
    const dark = mine(b, b.x.piece).filter((p) => p.act === "dark");
    if (b.x.piece === 1 && dark.length) return { hint: "lamp", at: near(dark).pos };
    if (b.x.piece === 2 && b.parts![TABS].act === "now") return { hint: "card", at: TAB };
    if (b.x.piece === 3 && dark.length) return { hint: "wipe", at: near(dark).pos };
    return null;
  },
};
