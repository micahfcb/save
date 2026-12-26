/**
 * Lacabaca. Half cow, half bus, and nobody knows what that is. He sings his own name all day: LA - CA - BA - CA. While he sings, the four drum pads light up in turn.
 * Run over them in the same order, and his own song gets into his legs: he has to dance until he is giddy. Then one kick blows a horn off his roof. He has three.
 *
 * SIZE. 1 in the arena, 0.55 when he is carried. `pos` is his middle on the ground. He is about 3.2 m high, 2.2 wide and 4 long.
 *
 * ACTS (boss.act)
 *   enter 1.5     he comes down the road and brakes (intro)
 *   SHOW, in the intro, x.demo 1: `sing` LA CA, `listen`, the partner runs over both pads, `jig`. Nobody can be hurt
 *   still         a breath. He looks at the hero
 *   hop 1.8       stage 3: the pads get up and change places, two and two
 *   sing          0.35 and then x.beat for each word. x.tone: the pad that sounds now
 *   listen        his hoof is at his ear: it is your turn. x.ear is 1 as long as an answer counts, also in the next three
 *   rev 1.6+      he paws the road, and the road before him is red. drive: down that road. leap 0.9: over everybody to a place on the road, harmless
 *   wrong 1.2     a wrong pad: he laughs, and sings it again
 *   jig 1.7 -> woozy 5.5    it was right. KICK HERE. A bomb counts too
 *   toot 1.1      a kick has blown off a horn. x.left counts without it already
 *   wake 0.7      nobody kicked: he sings the same again
 *   pack 0.8      no horn is left. Then dizzy, carried, flying, jailed
 *
 * STAGES. 1: two words, and the pads are as in the waves. 2: three words, and he drives down his road while you answer. 3: his whole name; before it the pads change places, and he uses both roads.
 *
 * PARTS (boss.parts). The four pads, id as in PADS. act: "rest", "sing" (his light), "good" (a right answer, stays lit), "bad" 0.6, "hop". `pos` moves only in "hop".
 *
 * X
 *   left       horns, 3 to 0
 *   n, done    words of this song, and how many of them were answered
 *   ord0..3    the song: which pad comes when
 *   tone       the pad that he sings now, or -1. beat: seconds for each word
 *   ear        1: an answer counts
 *   miss       tries in vain at this song: a wrong pad, or no answer
 *   at0..3     in which corner pad i stands. from0..3: from where it hops
 *   tx, tz     where he looks
 *   teach      1: the partner answers, all but the last word (aid.ts)
 *   demo       1 in the show
 *   (own memory: on, mate (pad under the hero and under the partner, + 1), wait (seconds without an answer), next (until he drives), side (which way a bus goes), way (which road), m0, gx, gz (where a drive or a leap ends), fx, fz, seen, wakes, vain, mash, shows, due)
 *
 * EVENTS { type: "boss", what }
 *   rise, sing (a song begins), tone (one word, `pos` = the pad), right, wrong, mute (a pad that says nothing now), hop, done (all right: he must dance), giddy, rev, drive, leap, laugh, toot, wake, pack, full, pat, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { CORNERS, PADS, PAD_R, ROAD } from "../../worlds/songland.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, wantsLesson } from "../aid.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, partnerOf, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

const SMALL = 0.55;
const R = 1.5;
const TIME = { enter: 1.5, breath: 0.35, still: 0.7, hop: 1.8, wrong: 1.2, jig: 1.7, open: 0.6, woozy: 5.5, toot: 1.1, wake: 0.7, pack: 0.8, leap: 0.9, demoJig: 0.9, bad: 0.6 };
/** By stage: words, and seconds for each. After a try in vain he sings slower. */
const SONG = [{ n: 2, beat: 1 }, { n: 3, beat: 0.9 }, { n: 4, beat: 0.85 }];
const SLOWER = 0.15;
/** patient: so long he waits for an answer. sign, less: the sign on the next pad comes after so long, and sooner after each try in vain. */
const LISTEN = { patient: 13, sign: [3.5, 6, 6], tries: 2 };
/** first, gap: seconds until he drives, and until he does it again. */
const DRIVE = { speed: 18, first: 2.2, gap: 3.1, hits: 1.9 };
/** Somebody has put the tablet down: he waits so long. */
const BREAK = { from: 5, to: 20 };
/** Meters in a second. He is on the ground before a kick counts. */
const FALL = 9;
const SHOW = { beat: 0.7, each: 0.95 };

const boss = (w: World) => w.state.boss!;
const AWAKE = new Set(["still", "hop", "sing", "listen", "rev", "drive", "leap", "wrong", "jig", "woozy", "toot", "wake"]);
const STANDS = new Set([...AWAKE].filter((a) => a !== "drive" && a !== "leap"));
const ANSWER = new Set(["listen", "rev", "drive", "leap"]);
const SINGS = new Set(["hop", "sing", ...ANSWER]);
const isOpen = (b: Boss) => !b.x.demo && (b.act === "woozy" || (b.act === "jig" && b.t > TIME.open));

function go(b: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function look(b: Boss, x: number, z: number, rate: number): void {
  b.x.tx = x;
  b.x.tz = z;
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
function lookAtHero(w: World, b: Boss, rate = 4): void {
  const p = active(w).pos;
  look(b, p[0], p[2], rate);
}
function calm(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- The pads

const song = (b: Boss, i: number) => b.x[`ord${i}`];
const pad = (b: Boss, i: number) => b.parts![i];
function rest(b: Boss): void {
  for (const p of b.parts!) if (p.act !== "rest") go(p, "rest");
}
function stepPads(b: Boss): void {
  b.parts!.forEach((p, i) => {
    p.t += STEP;
    if (p.act === "bad" && p.t >= p.dur) go(p, "rest");
    if (p.act !== "hop") return;
    // The two of a pair pass each other, each on its own side.
    const k = clamp(p.t / p.dur, 0, 1);
    const e = k * k * (3 - 2 * k);
    const from = CORNERS[b.x[`from${i}`]];
    const to = CORNERS[b.x[`at${i}`]];
    const dx = to[0] - from[0];
    const dz = to[2] - from[2];
    const l = hyp(dx, dz) || 1;
    const aside = Math.sin(Math.PI * k) * 1.9;
    p.pos[0] = from[0] + dx * e - (dz / l) * aside;
    p.pos[2] = from[2] + dz * e + (dx / l) * aside;
    if (p.t < p.dur) return;
    p.pos[0] = to[0];
    p.pos[2] = to[2];
    go(p, "rest");
  });
}
/** Two and two change places: across the one road or across the other. */
function hop(w: World, b: Boss): void {
  const far = w.rnd() < 0.5;
  for (let i = 0; i < 4; i++) {
    const c = b.x[`at${i}`];
    b.x[`from${i}`] = c;
    // Corners go round: 0 far left, 1 far right, 2 near right, 3 near left.
    b.x[`at${i}`] = far ? 3 - c : c ^ 1;
    go(pad(b, i), "hop", TIME.hop - 0.2);
  }
  go(b, "hop", TIME.hop);
  tell(w, "hop");
}
/** A new song: any words in any order, and the last one is his whole name. */
function compose(w: World, b: Boss): void {
  b.x.n = SONG[b.stage - 1].n;
  const all = [0, 1, 2, 3];
  for (let i = 0; i < 4; i++) b.x[`ord${i}`] = b.stage === 3 ? i : all.splice(Math.floor(w.rnd() * all.length), 1)[0];
}
const padUnder = (b: Boss, p: V3) => b.parts!.findIndex((q) => q.act !== "hop" && hyp(q.pos[0] - p[0], q.pos[2] - p[2]) < PAD_R);

/** Somebody has run onto pad i. */
function press(w: World, b: Boss, i: number): void {
  const p = pad(b, i);
  // A quick one answers while he is still singing: a word that was heard may be said.
  const early = b.act === "sing" && b.t > TIME.breath + b.x.beat * (b.x.done + 0.5);
  if (p.act === "good") return;
  if (!b.x.ear && !(early && song(b, b.x.done) === i)) {
    if (b.act !== "sing") tell(w, "mute", p.pos);
    return;
  }
  if (song(b, b.x.done) === i) {
    go(p, "good");
    b.x.done++;
    b.x.wait = 0;
    tell(w, "right", p.pos);
    return;
  }
  if (b.x.teach || b.x.demo) return;
  go(p, "bad", TIME.bad);
  tell(w, "wrong", p.pos);
  again(b);
  if (b.act !== "drive" && b.act !== "leap") {
    calm(w, b);
    go(b, "wrong", TIME.wrong);
    tell(w, "laugh");
  }
}
/** In vain: he will sing it once more. */
function again(b: Boss): void {
  b.x.ear = 0;
  b.x.miss++;
}
function answers(w: World, b: Boss): void {
  const a = active(w);
  const on = a.act === "squashed" ? 0 : padUnder(b, a.pos) + 1;
  if (on && on !== b.x.on && !b.x.demo) press(w, b, on - 1);
  b.x.on = on;
  const u = b.x.teach || b.x.demo ? partnerOf(w) : undefined;
  const mate = u ? padUnder(b, u.pos) + 1 : 0;
  // She says each word but the last one, and never a wrong one.
  if (mate && b.x.ear && mate - 1 === song(b, b.x.done) && b.x.done < hers(b)) press(w, b, mate - 1);
  if (!b.x.ear || b.x.done < b.x.n) return;
  b.x.ear = 0;
  calm(w, b);
  if (!b.x.demo) gotOn(b);
  go(b, "jig", b.x.demo ? TIME.demoJig : TIME.jig);
  tell(w, "done");
}
const hers = (b: Boss) => (b.x.demo ? b.x.n : b.x.n - 1);

// --- What he does

/** To a place on the road, in one jump over everybody. Like the cow and the moon. */
function leap(w: World, b: Boss, x: number, z: number): void {
  b.x.fx = b.pos[0];
  b.x.fz = b.pos[2];
  b.x.gx = x;
  b.x.gz = z;
  go(b, "leap", TIME.leap);
  tell(w, "leap");
}
const isHome = (b: Boss) => hyp(b.pos[0] - ROAD.x, b.pos[2] - ROAD.north) < 0.5;
function sing(w: World, b: Boss): void {
  if (!isHome(b)) return leap(w, b, ROAD.x, ROAD.north);
  rest(b);
  b.x.done = b.x.ear = b.x.wait = 0;
  b.x.beat = b.x.demo ? SHOW.beat : SONG[b.stage - 1].beat + SLOWER * Math.min(2, b.x.miss);
  go(b, "sing", TIME.breath + b.x.beat * b.x.n);
  tell(w, "sing");
}
/** The road before him gets red. In stage 3 he takes both roads in turn. */
function rev(w: World, b: Boss): void {
  const cross = Math.abs(b.pos[2] - ROAD.z) < 1;
  b.x.gx = cross ? -Math.sign(b.pos[0]) * ROAD.side : ROAD.x;
  b.x.gz = cross ? ROAD.z : b.pos[2] < ROAD.z ? ROAD.south : ROAD.north;
  go(b, "rev", Math.max(1.6, w.tune.bossWarn));
  b.x.m0 = warnLine(w, b.pos, b.x.gx, b.x.gz, ROAD.w, b.dur).id;
  tell(w, "rev");
}
const away = (w: World) => w.cheek.idle > BREAK.from && w.cheek.idle < BREAK.to;

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    b.x.n = 2;
    b.x.ord0 = 0;
    b.x.ord1 = 1;
    sing(w, b);
  },
  still(w, b) {
    lookAtHero(w, b);
    if (b.x.demo || b.t < b.dur || w.state.phase !== "boss") return;
    if (b.stage === 3 && !b.x.hopped) {
      b.x.hopped = 1;
      hop(w, b);
    } else sing(w, b);
  },
  hop(w, b) {
    lookAtHero(w, b);
    if (b.t >= b.dur) sing(w, b);
  },
  sing(w, b) {
    // He looks at the crossing, so that everybody sees his mouth.
    look(b, ROAD.x, ROAD.z, 6);
    const i = Math.floor((b.t - TIME.breath) / b.x.beat);
    const now = b.t < TIME.breath || i >= b.x.n ? -1 : song(b, i);
    if (now !== b.x.tone) {
      const last = b.x.tone >= 0 ? pad(b, b.x.tone) : undefined;
      if (last?.act === "sing") go(last, "rest");
      b.x.tone = now;
      if (now >= 0) {
        if (pad(b, now).act !== "good") go(pad(b, now), "sing", b.x.beat);
        tell(w, "tone", pad(b, now).pos);
      }
    }
    if (b.t < b.dur) return;
    b.x.ear = 1;
    b.x.wait = 0;
    b.x.next = DRIVE.first;
    go(b, "listen");
    if (b.x.on && song(b, b.x.done) === b.x.on - 1) press(w, b, b.x.on - 1);
  },
  listen(w, b) {
    lookAtHero(w, b, 3);
    if (b.x.demo) {
      // Something was in her way: the pad sounds all the same.
      if (b.t > SHOW.each * (b.x.done + 1)) press(w, b, song(b, b.x.done));
      return;
    }
    if (!b.x.ear) return sing(w, b);
    if (wantsLesson(w, b)) beginLesson(b);
    if (b.x.teach || away(w)) return;
    b.x.next -= STEP;
    const late = b.x.wait > LISTEN.patient;
    if (late) again(b);
    // In the first stage he comes only when nobody answers.
    if (late || (b.stage > 1 && b.x.next <= 0)) rev(w, b);
  },
  rev(w, b) {
    look(b, b.x.gx, b.x.gz, 9);
    if (b.t < b.dur) return;
    go(b, "drive", hyp(b.x.gx - b.pos[0], b.x.gz - b.pos[2]) / DRIVE.speed);
    tell(w, "drive");
  },
  drive(w, b) {
    const m = findWarning(w, b.x.m0);
    const x = b.x.gx - b.pos[0];
    const z = b.x.gz - b.pos[2];
    const d = hyp(x, z);
    const s = Math.min(d, DRIVE.speed * STEP);
    if (d > 1e-6) {
      b.pos[0] += (x / d) * s;
      b.pos[2] += (z / d) * s;
    }
    if (m) for (const u of units(w)) if (u.side === "hero" && covers(m, u.pos[0], u.pos[2]) && hyp(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]) < DRIVE.hits) hitHero(w, u, "drive");
    if (d - s > 1e-3) return;
    calm(w, b);
    b.x.next = DRIVE.gap;
    // In stage 3 the next one comes over the other road.
    if (b.stage === 3 && b.x.ear) {
      const cross = Math.abs(b.pos[2] - ROAD.z) < 1;
      return cross ? leap(w, b, ROAD.x, ROAD.north) : leap(w, b, w.rnd() < 0.5 ? ROAD.side : -ROAD.side, ROAD.z);
    }
    go(b, "listen");
  },
  leap(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[0] = b.x.fx + (b.x.gx - b.x.fx) * k;
    b.pos[2] = b.x.fz + (b.x.gz - b.x.fz) * k;
    b.pos[1] = Math.sin(Math.PI * k) * 4.2;
    if (k < 1) return look(b, ROAD.x, ROAD.z, 8);
    b.pos[1] = 0;
    if (b.x.ear) go(b, "listen");
    else sing(w, b);
  },
  wrong(w, b) {
    lookAtHero(w, b);
    if (b.t >= b.dur) sing(w, b);
  },
  jig(w, b) {
    // The last word can come while he is in the air.
    b.pos[1] = Math.max(0, b.pos[1] - FALL * STEP);
    b.heading = turnTo(b.heading, b.heading + 1, 5 * STEP);
    if (b.t < b.dur) return;
    if (b.x.demo) {
      rest(b);
      return go(b, "still", 9);
    }
    go(b, "woozy", TIME.woozy);
    tell(w, "giddy");
  },
  woozy(w, b) {
    lookAtHero(w, b, 1.5);
    if (b.x.vain > 25) stagger(w, b, 1.2, R);
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur + w.tune.dizzyMore + 1.5 * Math.min(2, b.x.slept)) return;
    b.x.slept++;
    go(b, "wake", TIME.wake);
    tell(w, "wake");
  },
  toot(w, b) {
    if (b.t < b.dur) return;
    if (b.x.left > 0) {
      b.stage = 4 - b.x.left;
      b.x.miss = b.x.slept = b.x.waits = 0;
      compose(w, b);
      rest(b);
      return go(b, "still", TIME.still);
    }
    rest(b);
    go(b, "pack", TIME.pack);
    tell(w, "pack");
  },
  wake(w, b) {
    if (b.t >= b.dur) sing(w, b);
  },
  pack(w, b) {
    if (b.t < b.dur) return;
    go(b, "dizzy", 7 + Math.min(3, 1.5 * b.x.wakes) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    if (b.x.wakes) stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    b.x.wakes++;
    // He has found one of his horns.
    b.x.left = 1;
    b.size = 1;
    go(b, "wake", TIME.wake);
    tell(w, "wake");
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** A kick has reached him while he was giddy. */
function toot(w: World, b: Boss): void {
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  b.x.left--;
  gotOn(b);
  go(b, "toot", TIME.toot);
  tell(w, "toot");
}

const near: V3 = [0, 0, 0];
/** Beside him, so that a sign does not cover his face while he sings. */
function beside(b: Boss): V3 {
  near[0] = b.pos[0] + 2.6;
  near[2] = b.pos[2] + 0.6;
  return near;
}
const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = Array.from({ length: 8 }, () => [0, 0, 0]);
const none: V3[] = [];

export const lacabaca: BossRules = {
  progress: ["right"],
  intro: TIME.enter + TIME.breath + SHOW.beat * 2 + SHOW.each * 2 + TIME.demoJig,
  create(w, stage) {
    const p = w.spec.bossStart;
    const b: Boss = {
      id: "lacabaca", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: PADS.map((id, i) => ({ id, pos: at(CORNERS[i]), heading: 0, act: "rest", t: 0, dur: 0 })),
      x: {
        left: 4 - stage, n: 0, done: 0, ord0: 0, ord1: 1, ord2: 2, ord3: 3, tone: -1, beat: 1, ear: 0, miss: 0, at0: 0, at1: 1, at2: 2, at3: 3, from0: 0, from1: 1, from2: 2, from3: 3, tx: 0, tz: 0, demo: 0,
        on: 0, wait: 0, next: 0, m0: 0, gx: 0, gz: 0, fx: 0, fz: 0, seen: 0, wakes: 0, slept: 0, waits: 0, hopped: 0, ...aidX(),
      },
    };
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.ear = b.x.done = b.x.miss = 0;
    b.x.tone = -1;
    rest(b);
    compose(w, b);
    go(b, "still", TIME.still);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    if (ANSWER.has(b.act) && b.x.ear && !away(w)) b.x.wait += STEP;
    ACTS[b.act](w, b);
    stepPads(b);
    if (ANSWER.has(b.act) || b.act === "sing") answers(w, b);
    if (AWAKE.has(b.act)) b.size = Math.min(1, b.size + STEP);
    b.solid = isOpen(b) || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (!AWAKE.has(b.act) || b.act === "leap" || b.act === "drive") return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    bodySpot.sure = isOpen(b);
    some.push(bodySpot);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!STANDS.has(b.act) && b.act !== "pack" && b.act !== "dizzy") return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (!STANDS.has(b.act) || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (isOpen(b)) {
      toot(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (!isOpen(b) || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    toot(w, b);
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
  /** As long as there is a song the friends stay off the pads, two places on each, because a pad is wide. */
  show(w) {
    const b = boss(w);
    if (!SINGS.has(b.act) && !b.x.demo) return none;
    b.parts!.forEach((p, i) => [-0.6, 0.6].forEach((side, k) => {
      const s = shown[i * 2 + k];
      s[0] = p.pos[0] + side;
      s[2] = p.pos[2];
    }));
    return shown;
  },
  /** In the show and in a lesson the partner runs from pad to pad. */
  across(w) {
    const b = boss(w);
    if (b.x.demo) return b.act === "still" || b.act === "jig" ? null : pad(b, song(b, Math.min(b.x.done, b.x.n - 1))).pos;
    return b.x.teach && ANSWER.has(b.act) && b.x.ear && b.x.done < hers(b) ? pad(b, song(b, b.x.done)).pos : null;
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
    if (b.x.demo) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (isOpen(b)) return { hint: "kick", at: b.pos, first: true };
    // In the first song, and after a try in vain: look and listen.
    if (b.act === "sing") return b.stage === 1 || b.x.miss ? { hint: "listen", at: beside(b) } : null;
    if (!b.x.ear || b.x.done >= b.x.n) return null;
    const { id: name, pos: next } = pad(b, song(b, b.x.done));
    if (b.x.teach) return b.x.done >= hers(b) ? { hint: name, at: next, first: true } : null;
    if (b.x.miss >= LISTEN.tries || b.x.wait > LISTEN.sign[b.stage - 1] / (1 + b.x.miss)) return { hint: name, at: next };
    // The first song of all: now it is your turn. Which pad comes first, he does not say yet.
    return b.stage === 1 && !b.x.done ? { hint: "back", at: beside(b) } : null;
  },
};
