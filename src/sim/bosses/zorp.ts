/**
 * Zorp, a small alien from the upper bunk. He loves the warm light of the planet lamps, and again and again he stands below one and warms himself. Then somebody pulls the lever of THIS lamp: there is no gravity any more,
 * everything floats up slowly, and he bumps his helmet on the lamp. He falls down and is dazed: kick him. Round 1: one lamp, one lever. Round 2: two lamps, and each has its own lever with a cable of its color.
 * Round 3: he wears heavy boots that hold him to the floor. Kick them off first.
 *
 * ACTS (boss.act). `dur` is the full length, 0 open-ended.
 *   enter 1.4    he sails in with one long moon jump and lands below the lamp. In the show (x.show 1): then bask 0.8, the partner pulls, rise, fall, stun 0.8. Nobody can be hurt
 *   roam         he stomps about for a moment
 *   walk         to the lamp x.lamp. It gets brighter
 *   bask 6+      he stands below the lamp and warms himself. PULL ITS LEVER NOW. In round 3, with his boots on (x.boots 1): KICK HIM, the boots fly off
 *   rise 1.5     no gravity: he floats up to the lamp. pos[1] is his height. fall 0.45: bump, and down
 *   stun 6+      KICK HERE. hurt 1: he was hit
 *   drift 1.7    a lever at the wrong time, or the wrong one: he floats a little and has fun
 *   crouch 1.7+  WARNING: he bends his knees, the ring lies there. leap 1.1: one high slow moon jump. thud 0.8
 *   coil 1.7+    WARNING from round 2 on: a strip. hops 1.5: three jumps along it, each landing counts. Then thud
 *   free 0.8     he shakes himself: nobody kicked, or after the entrance
 *   dizzy 8+     he can be lifted. carried, flying, jailed: behind bars
 *
 * PARTS  0-2 "lamp0".."lamp2": up (it is not there), down 1 (it comes), hang, bump 1.6 (he has hit it). 3-5 "lever0".."lever2": off, out 0.8 (it comes), ready, pulled 2.8 (it goes back by itself). 6 "boots": off, on, fly 0.8, lies.
 *        Ids for grab: -2 minus the number.
 * X      g      0 to 1: how much everything floats now. gs: the lamp whose lever was pulled, -1 none
 *        lamp   where he goes or stands. boots 1: they are on. show 1: the entrance. teach: the partner goes to the lever
 *        Own memory: gt, gx, gz, sx, sz, dx, dz, m0, ease, away, turn, next (attacks until he basks), nth, prey, seen, wakes, landed, and those of aid.ts
 * EVENTS { type: "boss", what }: hop, land, bask, lever (a pull that counts), float (a pull that does not), wrong (the other lever), heavy (his boots hold him), sputter (only hammered), boots (they fly off), bonk, stun, hurt, free,
 *        crouch, leap, thud, coil, boing, giggle, full (he can be lifted), wake, teach, end
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { canKick } from "../ball.ts";
import { hitHero } from "../caught.ts";
import { fitOnes } from "../cheek.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, mix, turnTo } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, units, type Body, type World } from "../world.ts";
import { BOOTS, LAMP, LAMPS, LEVER, LEVERS, RISE, ROUND, SIZE, UNDER } from "./zorp-places.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";

const R = 0.95;
const TIME = { enter: 1.4, show: 0.8, rise: 1.5, fall: 0.45, float: 1.7, warn: 1.7, leap: 1.1, hops: 1.5, thud: 0.8, hurt: 1, free: 0.8, out: 0.8, down: 1, back: 2.8, bump: 1.6, boots: 0.8 };
const STUN = { long: 6, more: 4 };
const BASK = { long: 6, more: 4.5 };
const WALK = [2.8, 3, 3.1];
const TO_LAMP = 4.2;
const RING = [2.3, 2.5, 2.7];
const HOPS = { far: 10.5, wide: 2.8, high: 1.5, r: 2.2 };
const EASY = { from: 14, to: 45 };
const BREAK = { from: 8, to: 18 };
const MASH = 4.4;
const HOVER = 0.9;

const boss = (w: World) => w.state.boss!;
const GONE_AWAY = new Set(["carried", "flying", "jailed"]);
/** Nothing has got him yet. */
const FREE = new Set(["roam", "walk", "bask", "drift", "free", "crouch", "coil", "thud"]);
/** The levers can be pulled then. */
const CALM = new Set(["roam", "walk", "bask"]);
type Part = NonNullable<Boss["parts"]>[number];

function go(b: Boss | Part, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const patience = (b: Boss) => (b.x.away ? 0 : Math.max(b.x.ease, clamp((b.x.vain - EASY.from) / (EASY.to - EASY.from), 0, 1)));
const mashes = (w: World, b: Boss) => w.cheek.vain >= MASH || hammers(b);
/** So long nobody has touched anything. Watching the show is not idle. */
const idle = (w: World) => Math.min(w.cheek.idle, w.state.phaseT);
const coming = (w: World) => w.state.ball.state === "flying" && w.kick.at === BOSS;
const lamps = (b: Boss) => ROUND[b.stage - 1];
const lampOf = (b: Boss) => LAMPS[b.x.lamp];
const under = (b: Boss) => hyp(b.pos[0] - lampOf(b)[0], b.pos[2] - lampOf(b)[2]) < UNDER;
/** Now the right lever brings him down. */
const open = (b: Boss) => b.act === "bask" && !b.x.boots;
function on(b: Boss): void {
  b.x.ease = patience(b) * 0.85;
  if (!b.x.show) gotOn(b);
}
function calmSign(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- Lamps, levers, boots

/** The lamps and levers of this round come, the others go. */
function setUp(b: Boss, at_once = false): void {
  LAMPS.forEach((_, i) => {
    const here = lamps(b).includes(i);
    const l = b.parts![LAMP + i];
    const h = b.parts![LEVER + i];
    if (here && l.act === "up") go(l, at_once ? "hang" : "down", at_once ? 0 : TIME.down);
    if (!here) go(l, "up");
    if (here && h.act === "off") go(h, at_once ? "ready" : "out", at_once ? 0 : TIME.out);
    if (!here) go(h, "off");
  });
  b.x.boots = b.stage === 3 ? 1 : 0;
  go(b.parts![BOOTS], b.stage === 3 ? "on" : "off");
}
function stepPart(b: Boss, p: Part, i: number): void {
  p.t += STEP;
  if (p.act === "fly") {
    const k = Math.min(1, p.t / p.dur);
    p.pos[0] = b.x.bx + b.x.bw * 5 * k;
    p.pos[1] = 5 * k * (1 - k) + 0.4 * (1 - k);
    p.pos[2] = b.x.bz + 2.4 * k;
  }
  if (!p.dur || p.t < p.dur) return;
  if (i === BOOTS) go(p, "lies");
  else go(p, i < LEVER ? "hang" : "ready");
}
/** How much everything floats. Slowly up and softly down again: whoever flies along must not get sick. */
function float(w: World, b: Boss): void {
  if (b.x.gt > 0) b.x.gt = Math.max(0, b.x.gt - STEP);
  const goal = b.act === "rise" || b.x.gt > 0 ? 1 : 0;
  b.x.g = clamp(b.x.g + (goal ? STEP / 1.3 : -STEP / 0.7), 0, 1);
  if (b.x.g <= 0) {
    b.x.gs = -1;
    return;
  }
  const k = b.x.g * b.x.g * (3 - 2 * b.x.g);
  for (const u of units(w)) if (u.side === "hero" && !["squashed", "turned", "carried", "flying"].includes(u.act)) u.pos[1] = HOVER + k * (0.75 + 0.5 * ((u.id * 0.37) % 1));
}
/** Somebody has pulled this lever. */
function pullLever(w: World, b: Boss, i: number, u: Body): void {
  const h = b.parts![LEVER + i];
  if (h.act !== "ready") return;
  if (!b.x.show && !b.x.teach && mashes(w, b)) {
    go(h, "pulled", 1.2);
    tell(w, "sputter", h.pos);
    return;
  }
  void u;
  go(h, "pulled", TIME.back);
  b.x.gs = i;
  if (open(b) && i === b.x.lamp) {
    on(b);
    b.x.sx = b.pos[0];
    b.x.sz = b.pos[2];
    b.x.wakes = 0;
    go(b, "rise", TIME.rise);
    tell(w, "lever", h.pos);
    return;
  }
  b.x.gt = TIME.float - 0.5;
  if (b.act === "bask") {
    // The other half of the room floats, or his boots are too heavy. He stays and laughs, and there is still time.
    b.t = Math.min(b.t, b.dur - 4.5);
    tell(w, b.x.boots && i === b.x.lamp ? "heavy" : "wrong", h.pos);
    return;
  }
  tell(w, "float", h.pos);
  if (b.x.boots) return;
  go(b, "drift", TIME.float);
}
function kickBoots(w: World, b: Boss): void {
  on(b);
  b.x.boots = 0;
  b.x.bx = b.pos[0];
  b.x.bz = b.pos[2];
  b.x.bw = active(w).pos[0] > b.pos[0] ? -1 : 1;
  go(b.parts![BOOTS], "fly", TIME.boots);
  b.parts![BOOTS].pos = [b.pos[0], 0.4, b.pos[2]];
  // He looks at his socks for a while.
  b.t = 0;
  tell(w, "boots");
}
function hurt(w: World, b: Boss): void {
  on(b);
  go(b, "hurt", TIME.hurt);
  say(w, { type: "ballHit", unit: BOSS, pos: [b.pos[0], b.pos[1] + b.size, b.pos[2]], row: 0 });
  tell(w, "hurt");
}

// --- What he does

function roam(w: World, b: Boss): void {
  go(b, "roam", w.tune.bossRest * (0.55 + 0.3 * w.rnd()) + patience(b));
  const a = active(w).pos;
  const h = headingOf(b.pos[0] - a[0], b.pos[2] - a[2]) + w.rnd.range(-0.9, 0.9);
  const far = w.rnd.range(5, 7.5);
  b.x.gx = clamp(a[0] + dirX(h) * far, -9, 9);
  b.x.gz = clamp(a[2] + dirZ(h) * far, -8, 7);
}
function toLamp(b: Boss): void {
  const all = lamps(b);
  b.x.nth++;
  b.x.lamp = all[b.x.nth % all.length];
  go(b, "walk", 9);
}
/** Not while the player has put the tablet down, and seldom while few are left or the played one is in danger. */
function strikes(w: World, b: Boss): boolean {
  if (b.x.teach || w.state.warnings.length || (idle(w) > BREAK.from && idle(w) < BREAK.to)) return false;
  return !((active(w).cracked || fitOnes(w) < 3) && w.rnd() < 0.6);
}
function next(w: World, b: Boss): void {
  if (b.x.next <= 0) toLamp(b);
  else roam(w, b);
}
function attack(w: World, b: Boss): void {
  const u = bossPrey(w);
  const dur = Math.max(TIME.warn, w.tune.bossWarn + 0.1) + 0.8 * patience(b);
  b.x.prey = u.id;
  b.x.turn++;
  if (b.stage > 1 && b.x.turn % 2 === 1) {
    go(b, "coil", dur);
    b.x.m0 = warnLine(w, b.pos, u.pos[0], u.pos[2], HOPS.wide, dur).id;
  } else {
    go(b, "crouch", dur);
    b.x.m0 = warnRing(w, u.pos[0], u.pos[2], RING[b.stage - 1], dur).id;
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
  const to: V3 = [b.pos[0] + dirX(h) * HOPS.far, 0, b.pos[2] + dirZ(h) * HOPS.far];
  b.x.dx = m.shape.to[0] = clamp(to[0], -12, 12);
  b.x.dz = m.shape.to[2] = clamp(to[2], -11, 13);
}
function strike(w: World, b: Boss, why: string, reach = Infinity): void {
  const m = findWarning(w, b.x.m0);
  if (m) for (const u of units(w)) if (u.side === "hero" && flatDist(u.pos, b.pos) < reach && covers(m, u.pos[0], u.pos[2])) hitHero(w, u, why);
}
function beginMove(b: Boss, act: string, dur: number): void {
  b.x.sx = b.pos[0];
  b.x.sz = b.pos[2];
  b.x.landed = 0;
  go(b, act, dur);
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    const [x, , z] = LAMPS[lamps(b)[0]];
    b.pos[0] = mix(b.x.sx, x, k);
    b.pos[2] = mix(b.x.sz, z, k);
    b.pos[1] = 15 * k * (1 - k);
    if (!b.x.landed && !w.state.brief) {
      b.x.landed = 1;
      tell(w, "hop");
    }
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    // After a loss that is his whole entrance.
    if (w.state.brief) return;
    tell(w, "land");
    b.x.lamp = 0;
    go(b, "bask", TIME.show);
  },
  roam(w, b) {
    glide(w, b, b.x.gx, b.x.gz, WALK[b.stage - 1], 0.4, R);
    if (b.t < b.dur) return;
    if (b.x.next <= 0 || !strikes(w, b)) {
      // Whoever has put the tablet down, or whom he spares now, sees him go to the lamp.
      toLamp(b);
      return;
    }
    b.x.next--;
    attack(w, b);
  },
  walk(w, b) {
    const p = lampOf(b);
    glide(w, b, p[0], p[2], TO_LAMP, 0.25, R);
    if (!under(b) && b.t < b.dur) return;
    if (!under(b)) return next(w, b);
    go(b, "bask", BASK.long + BASK.more * patience(b));
    tell(w, "bask");
  },
  bask(w, b) {
    const p = lampOf(b);
    b.pos[0] += (p[0] - b.pos[0]) * 0.06;
    b.pos[2] += (p[2] - b.pos[2]) * 0.06;
    if (b.x.show) {
      if (b.t < b.dur) return;
      const u = partnerOf(w);
      if (u) setAct(u, "grab", 0.35);
      pullLever(w, b, 0, u ?? active(w));
      return;
    }
    if (b.t < b.dur || coming(w) || (b.x.teach && teacherOf(w) && b.t < b.dur + 5)) return;
    b.x.next = 1;
    next(w, b);
  },
  drift(w, b) {
    b.pos[1] = 0.9 * b.x.g * b.x.g * (3 - 2 * b.x.g);
    if (b.t < b.dur && b.x.g > 0) return;
    if (b.x.g > 0) return;
    b.pos[1] = 0;
    next(w, b);
  },
  rise(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    const p = lampOf(b);
    b.pos[0] = mix(b.x.sx, p[0], k);
    b.pos[2] = mix(b.x.sz, p[2], k);
    b.pos[1] = RISE * k * k * (3 - 2 * k) ** 0.8;
    if (b.t < b.dur) return;
    go(b.parts![LAMP + b.x.lamp], "bump", TIME.bump);
    go(b, "fall", TIME.fall);
    tell(w, "bonk");
  },
  fall(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[1] = RISE * (1 - k * k);
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    go(b, "stun", b.x.show ? 0.8 : STUN.long + STUN.more * patience(b) + w.tune.dizzyMore);
    tell(w, "stun");
  },
  stun(w, b) {
    if (b.t < b.dur || coming(w) || b.x.show) return;
    // He was so nearly caught that he goes straight back to a lamp.
    b.x.next = 0;
    go(b, "free", TIME.free);
    tell(w, "free");
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      b.x.next = 1;
      b.x.nth = w.rnd() < 0.5 ? 0 : 1;
      setUp(b);
      go(b, "free", TIME.free);
      tell(w, "free");
      return;
    }
    go(b, "dizzy", 8 + 2 * patience(b) + Math.min(3, 1.5 * b.x.wakes) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  free(w, b) {
    if (b.t >= b.dur) next(w, b);
  },
  crouch(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.3) aim(w, b);
    if (b.t < b.dur) return;
    beginMove(b, "leap", TIME.leap);
    tell(w, "leap");
  },
  leap(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[0] = mix(b.x.sx, b.x.dx, k);
    b.pos[2] = mix(b.x.sz, b.x.dz, k);
    b.pos[1] = 15 * k * (1 - k);
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    strike(w, b, "thud");
    calmSign(w, b);
    go(b, "thud", TIME.thud);
    tell(w, "thud");
  },
  coil(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.3) aim(w, b);
    if (b.t < b.dur) return;
    beginMove(b, "hops", TIME.hops);
    tell(w, "leap");
  },
  hops(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    const part = (k * 3) % 1;
    b.pos[0] = mix(b.x.sx, b.x.dx, k);
    b.pos[2] = mix(b.x.sz, b.x.dz, k);
    b.pos[1] = HOPS.high * 4 * part * (1 - part);
    if (Math.floor(k * 3) > b.x.landed) {
      b.x.landed++;
      strike(w, b, "hops", HOPS.r);
      tell(w, "boing");
    }
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    calmSign(w, b);
    go(b, "thud", TIME.thud);
  },
  thud(w, b) {
    if (b.t >= b.dur) next(w, b);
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
    b.x.wakes++;
    b.x.next = 0;
    go(b, "free", TIME.free);
    tell(w, "wake");
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

// --- Help

/** What the partner does for a child who is stuck: he kicks off the boots, or pulls the right lever. The kick at him is left. */
function lesson(w: World, b: Boss): void {
  if (b.x.teach) {
    const u = teacherOf(w);
    if (!u || !FREE.has(b.act)) return void (b.x.teach = 0);
    if (b.act !== "bask" || b.t < 0.8) return;
    const to = b.x.boots ? b.pos : LEVERS[b.x.lamp];
    if (flatDist(u.pos, to) > (b.x.boots ? 4.2 : 1.9)) return;
    const shows = b.x.shows;
    tell(w, "teach", at(to));
    if (b.x.boots) {
      setAct(u, "kick", 0.4);
      kickBoots(w, b);
      b.x.teach = 1;
    } else {
      setAct(u, "grab", 0.35);
      go(b.parts![LEVER + b.x.lamp], "ready");
      pullLever(w, b, b.x.lamp, u);
      b.x.teach = 0;
    }
    // It was a lesson, so the next one comes soon when it did not help.
    b.x.shows = Math.max(1, shows);
    return;
  }
  if (CALM.has(b.act) && wantsLesson(w, b)) {
    beginLesson(b);
    b.x.next = 0;
    if (b.act === "roam") toLamp(b);
  }
}

const some: Spot[] = [];
const him = makeSpot(BOSS);
const solid: Bulk[] = [];
const body = makeBulk(0, 1);
const posts = LEVERS.map(() => makeBulk(0, 0.82));

export const zorp: BossRules = {
  intro: 5.5,
  progress: ["lever", "boots", "bonk"],
  create(w, stage) {
    const p = w.spec.bossStart;
    const first = LAMPS[ROUND[stage - 1][0]];
    const b: Boss = {
      id: "zorp", pos: [first[0] * 0.4, 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: SIZE, solid: 0,
      x: { g: 0, gs: -1, gt: 0, lamp: ROUND[stage - 1][0], boots: 0, show: 1, gx: 0, gz: 0, sx: first[0] * 0.4, sz: p[2], dx: 0, dz: 0, bx: 0, bz: 0, bw: 1, m0: 0, ease: 0, away: 0, turn: 0, next: 0, nth: 1, wakes: 0, prey: 0, seen: 0, landed: 0, ...aidX() },
      parts: [
        ...LAMPS.map((pos, i) => ({ id: `lamp${i}`, pos: at(pos), heading: 0, act: "up", t: 0, dur: 0 })),
        ...LEVERS.map((pos, i) => ({ id: `lever${i}`, pos: at(pos), heading: 0, act: "off", t: 0, dur: 0 })),
        { id: "boots", pos: [0, 0, 0] as V3, heading: 0, act: "off", t: 0, dur: 0 },
      ],
    };
    setUp(b, true);
    return b;
  },
  begin(w) {
    const b = boss(w);
    calmSign(w, b);
    const [x, , z] = lampOf(b);
    if (w.state.brief || b.stage > 1) [b.pos[0], b.pos[2]] = [x, z];
    b.pos[1] = 0;
    b.x.show = b.x.teach = b.x.gt = b.x.g = b.x.landed = 0;
    b.x.gs = -1;
    b.x.next = 0;
    b.x.nth = 1;
    for (const p of b.parts!) go(p, p === b.parts![BOOTS] ? "off" : LAMPS.length > b.parts!.indexOf(p) ? "up" : "off");
    setUp(b, true);
    go(b, "free", TIME.free);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    b.x.away = idle(w) > BREAK.to ? 1 : 0;
    b.parts!.forEach((p, i) => stepPart(b, p, i));
    ACTS[b.act](w, b);
    float(w, b);
    if (["roam", "walk", "enter", "bask", "drift", "free", "stun", "rise"].includes(b.act)) {
      const a = active(w).pos;
      const goal = b.x.show || b.act === "bask" || b.act === "rise" ? Math.PI : headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
      b.heading = turnTo(b.heading, goal, 5 * STEP);
    }
    if (w.state.phase === "boss") lesson(w, b);
    b.solid = b.act === "stun" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.show || !(b.act === "stun" || (b.act === "bask" && b.x.boots))) return some;
    him.x = b.pos[0];
    him.z = b.pos[2];
    him.r = R;
    some.push(him);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!GONE_AWAY.has(b.act) && b.pos[1] < 1 && b.act !== "enter") {
      body.x = b.pos[0];
      body.z = b.pos[2];
      solid.push(body);
    }
    posts.forEach((p, i) => {
      if (b.parts![LEVER + i].act === "off") return;
      p.x = LEVERS[i][0];
      p.z = LEVERS[i][2];
      solid.push(p);
    });
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.show || b.x.seen === w.kick.id || GONE_AWAY.has(b.act) || b.act === "hurt" || b.act === "dizzy" || b.pos[1] > 1.2) return null;
    if (distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + 0.4) return null;
    b.x.seen = w.kick.id;
    if (b.act === "stun") {
      hurt(w, b);
      return "hit";
    }
    if (b.act === "bask" && b.x.boots) {
      kickBoots(w, b);
      return "hit";
    }
    tell(w, "giggle");
    say(w, { type: "ballBlocked", pos: [tx, Math.max(0.45, w.state.ball.pos[1]), tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.x.show || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    if (b.act === "stun") hurt(w, b);
    else if (b.act === "bask" && b.x.boots) kickBoots(w, b);
    else return false;
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (b.x.show || !CALM.has(b.act)) return null;
    const near = lamps(b).filter((i) => b.parts![LEVER + i].act === "ready" && hyp(LEVERS[i][0] - x, LEVERS[i][2] - z) < reach);
    return near.length ? -2 - LEVER - near[0] : null;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : boss(w).parts![-2 - id].pos),
  turn(w, id, heading) {
    if (id === BOSS) boss(w).heading = heading;
  },
  pull(w, id) {
    if (id === BOSS) return false;
    pullLever(w, boss(w), -2 - id - LEVER, active(w));
    return true;
  },
  show(w) {
    const b = boss(w);
    return GONE_AWAY.has(b.act) || b.act === "dizzy" ? [] : lamps(b).map((i) => LEVERS[i]);
  },
  /** In the show the partner stands at the lever. In a lesson he goes where the trick is. */
  across(w, u) {
    const b = boss(w);
    if (u.id !== w.state.partner) return null;
    if (b.x.show) return w.state.brief ? null : [LEVERS[0][0] + 1.1, 0, LEVERS[0][2] + 0.5];
    if (!b.x.teach) return null;
    if (b.x.boots) return [b.pos[0], 0, b.pos[2] + 3.4];
    const p = LEVERS[b.x.lamp];
    return [p[0] - Math.sign(p[0] || -1) * 1.2, 0, p[2] + 0.4];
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
    go(b, "jailed", 2.6);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.x.show) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "stun") return { hint: canKick(active(w)) ? "kick" : "stick", at: b.pos };
    if (b.act === "bask" && b.x.boots) return { hint: "boots", at: b.pos };
    // While he is on his way there it leads to the right lever already. The hand waits until he stands in the light.
    if (b.act === "bask" || (b.act === "walk" && !b.x.boots)) return { hint: "lever", at: LEVERS[b.x.lamp] as V3 };
    return null;
  },
};
