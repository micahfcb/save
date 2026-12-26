/**
 * King Stripes: a striped shield with a parrot's head and three proud feathers, very vain. Before a striped banner nobody can see him, for he has the same stripes.
 * Only his orange feet stand there below. Whoever pulls the cord of that banner rolls it up, and he stands there surprised, his wings in the air. A kick then costs him a feather. He has three.
 *
 * SIZE. About 2.8 m wide and 3.9 m high with his feathers at size 1, `pos` is his middle on the ground. SMALL while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.5    he struts out of the castle and shows himself (after a loss only this, 1.4)
 *   SHOW with `x.demo` 1: `sneak` 0.8 to a banner, `hid` 1.1 (he blinks out of the cloth), the partner pulls, `found` 1.2, `huff` 0.5
 *   twirl 1      he turns around once, the banners fall down (`x.hide` goes up)
 *   sneak        he goes to banner `x.at`. From stage 2 on only his feet can be seen
 *   hid          before the banner. `x.clue` 0 his feet, 1 they tap and a feather wiggles, 2 he giggles and his eyes look out of the cloth
 *   dash         stage 3: the hero has come near, and his feet run to another banner. At most DASHES times, then `x.pants` 1: he is out of breath
 *   crouch       the line on the floor shows where he will run, his angry eyes are open in the cloth
 *   charge 0.5   along the line, his shield before him
 *   skid 1       he has missed or hit, and is proud of it. Then `sneak`
 *   found 5.5    the banner is up. KICK HERE. A bomb counts too
 *   huff 0.6     nobody kicked: he shakes his feathers and goes on
 *   ruffled 1.5  a kick has cost him a feather. `x.left` counts without it already
 *   dizzy        no feather is left: he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: one feather grows again
 *
 * STAGES, by `x.left`. 1 (3 left): three banners, he goes there before all eyes. 2: four banners, only his feet are to be seen, and a bad guy with purple shoes hides at another one. 3: all six, and he runs on when somebody comes near.
 *
 * X: left (feathers, 3 to 0), at (banner), hide (0 to 1: how much of him is gone), clue, pants, demo, m0 (id of his warning), tx, tz (where he looks)
 *    own memory: fx, fz, gx, gz (a way: from, to), seen (last kick), waits, wakes, try (seconds of this hiding), tried (tries in vain), runs, rest, laugh (0 to 1 after a pull in vain), and vain, mash, shows, due, teach (aid.ts)
 *
 * EVENTS { type: "boss", what }
 *   rise, tada, twirl, sneak, gone (he is not to be seen now), giggle (clue 2), dash, pants, crouch, charge, skid, found, empty (a cord in vain, he laughs), decoy (a bad guy falls out), feather, huff, bare (the last feather is gone), full (he can be lifted),
 *   pat (a kick in vain), teach, wake, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { HANGS } from "../../worlds/tapestry.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, waitsForHim, wantsLesson, teacherOf } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { cordAt, cordOf, downOnes, hangs, roll, stepBanners, tumble } from "../banners.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { cast } from "../ground.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

export const SMALL = 0.45;
export const FEATHERS = 3;
const R = 1.25;
const TIME = { enter: 1.4, brief: 1.4, demoSneak: 0.8, demoHid: 1.1, demoFound: 1.0, demoHuff: 0.5, twirl: 1, charge: 0.5, skid: 1, found: 5.5, huff: 0.6, ruffled: 1.5 };
/** The banners of each stage, and so many of them hide a bad guy. */
const SETS = [[1, 2, 3], [1, 2, 3, 4], [0, 1, 2, 3, 4, 5]];
const DECOYS = [0, 1, 1];
/** Meters in a second. */
const RUN = [5, 7, 8];
const DASH = 9.5;
const DASHES = 2;
const NEAR = 4.6;
/** Seconds of hiding until his feet tap, until he giggles, and until the sign for the cord comes. */
const CLUE = [[0.6, 4], [2.5, 8], [3, 9]];
const SIGN = [1.2, 8, 9];
/** Seconds of hiding until he jumps out, by stage, and later in the same hiding place. */
const REST = [7, 7, 8];
/** His run goes a little past whoever he means, but never across the whole court. `speed`: metres in a second. */
const LANE = { least: 9, past: 2.5, most: 24, w: 2.3, speed: 24 };
const laneTo = (far: number) => Math.max(LANE.least, Math.min(LANE.most, far + LANE.past));
const FOLLOWS = 0.5;
const LONGER = 3;
const LESSON = 14;
/** Whoever hammers both buttons pulls any cord at any time. King Stripes hears him from far away, and is gone before the banner is up. */
const LOUD = 7;

const boss = (w: World) => w.state.boss!;
/** Before a banner and not to be seen. */
const HIDES = new Set(["hid", "crouch"]);
const STANDS = new Set(["hid", "crouch", "skid", "found", "huff", "ruffled", "twirl"]);
const turn = (b: Boss) => clamp(FEATHERS - b.x.left, 0, 2);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function look(b: Boss, x: number, z: number, rate = 8): void {
  b.x.tx = x;
  b.x.tz = z;
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.5) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
const lookAtHero = (w: World, b: Boss, rate = 8) => look(b, active(w).pos[0], active(w).pos[2], rate);

// --- Hiding

const place = (w: World, i: number, left: number) => {
  w.state.props[i].left = left;
};
/** Bad guys who still hide stay where they are. */
const isFree = (w: World, i: number) => hangs(w, i) && w.state.props[i].left === 0;
/** All banners of this stage hang down again, and bad guys hide before some of them. */
function hang(w: World, b: Boss, set: readonly number[], decoys: number): void {
  HANGS.forEach((_, i) => {
    roll(w, i, !set.includes(i));
    place(w, i, 0);
  });
  for (let k = 0; k < decoys; k++) {
    const free = set.filter((i) => w.state.props[i].left === 0 && i !== b.x.at);
    place(w, free[Math.floor(w.rnd() * free.length)], 1);
  }
}
/** He goes to a banner that hangs down: never the last one, and not into the arms of the hero. */
function sneak(w: World, b: Boss, act = "sneak", speed = RUN[turn(b)]): void {
  const a = active(w).pos;
  let from = downOnes(w).filter((i) => isFree(w, i) && i !== b.x.at);
  if (from.length < 1) {
    hang(w, b, SETS[turn(b)], 0);
    from = SETS[turn(b)].filter((i) => i !== b.x.at);
  }
  const far = from.filter((i) => flatDist(HANGS[i].stand, a) > NEAR + 1);
  let list = far.length ? far : from;
  // On the run he takes one of the next two.
  if (act === "dash") list = [...list].sort((p, q) => flatDist(HANGS[p].stand, b.pos) - flatDist(HANGS[q].stand, b.pos)).slice(0, 2);
  if (b.x.at >= 0) place(w, b.x.at, 0);
  b.x.at = list[Math.floor(w.rnd() * list.length)];
  b.x.fx = b.pos[0];
  b.x.fz = b.pos[2];
  const to = HANGS[b.x.at].stand;
  go(b, act, Math.max(0.5, flatDist(to, b.pos) / speed));
  tell(w, act);
}
function arrive(w: World, b: Boss): void {
  place(w, b.x.at, 2);
  b.x.clue = 0;
  b.x.try = 0;
  b.x.hide = 1;
  b.x.rest = REST[turn(b)] + w.tune.ease;
  go(b, "hid");
  tell(w, "gone");
}
/** On the way to his banner. */
function walkOver(b: Boss): void {
  const to = HANGS[b.x.at].stand;
  const k = Math.min(1, b.t / b.dur);
  const e = k * k * (3 - 2 * k);
  b.pos[0] = b.x.fx + (to[0] - b.x.fx) * e;
  b.pos[2] = b.x.fz + (to[2] - b.x.fz) * e;
  // At the end he turns around and looks out.
  if (k < 0.8) look(b, to[0], to[2], 14);
  else b.heading = turnTo(b.heading, HANGS[b.x.at].heading, 16 * STEP);
}
function reveal(w: World, b: Boss): void {
  drop(w, b);
  roll(w, b.x.at, true);
  place(w, b.x.at, 0);
  b.x.hide = b.x.waits = b.x.pants = b.x.laugh = 0;
  b.heading = HANGS[b.x.at].heading;
  go(b, "found", b.x.demo ? TIME.demoFound : TIME.found + (b.x.shows ? LONGER : 0) + w.tune.dizzyMore);
  tell(w, "found");
}
function drop(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function hit(w: World, b: Boss): void {
  b.x.left--;
  b.x.tried = 0;
  gotOn(b);
  go(b, "ruffled", TIME.ruffled);
  tell(w, b.x.left > 0 ? "feather" : "bare");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    const p = w.spec.bossStart;
    const k = Math.min(1, b.t / (b.dur * 0.55));
    b.pos[2] = p[2] - 4 * (1 - k);
    look(b, active(w).pos[0] * 0.3, 12);
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    b.x.fx = b.pos[0];
    b.x.fz = b.pos[2];
    go(b, "sneak", TIME.demoSneak);
    tell(w, "sneak");
  },
  twirl(w, b) {
    lookAtHero(w, b, 20);
    if (b.t < b.dur) return;
    hang(w, b, SETS[turn(b)], DECOYS[turn(b)]);
    b.x.runs = 0;
    b.x.pants = 0;
    // The sets are down, or on their way.
    sneak(w, b);
  },
  sneak(w, b) {
    b.x.hide = turn(b) || b.x.demo ? Math.min(1, b.t / 0.4) * (b.x.demo ? clamp((b.t / b.dur - 0.6) / 0.4, 0, 1) : 1) : clamp((b.t / b.dur - 0.72) / 0.28, 0, 1);
    walkOver(b);
    if (b.t < b.dur) return;
    arrive(w, b);
    if (b.x.demo) b.dur = TIME.demoHid;
  },
  dash(w, b) {
    b.x.hide = 1;
    walkOver(b);
    if (b.t < b.dur) return;
    const tried = b.x.try;
    arrive(w, b);
    b.x.try = tried;
    if (b.x.runs < DASHES) return;
    b.x.pants = 1;
    tell(w, "pants");
  },
  hid(w, b) {
    b.x.hide = 1;
    b.heading = turnTo(b.heading, HANGS[b.x.at].heading, 10 * STEP);
    b.x.tx = active(w).pos[0];
    b.x.tz = active(w).pos[2];
    if (b.x.demo) {
      b.x.clue = b.t > 0.35 ? 2 : 0;
      if (b.t >= b.dur) reveal(w, b);
      return;
    }
    if (w.state.phase !== "boss") return;
    const [taps, looks] = CLUE[turn(b)];
    const clue = b.x.try > looks || b.x.tried > 1 || b.x.teach || b.x.laugh > 0 ? 2 : b.x.try > taps ? 1 : 0;
    if (clue > b.x.clue && clue === 2) tell(w, "giggle");
    b.x.clue = clue;
    const busy = w.state.grabs === "toss" || b.x.teach || active(w).act === "grab";
    if (turn(b) === 2 && !busy && b.t > 0.7 && b.x.runs < DASHES && flatDist(active(w).pos, b.pos) < NEAR && downOnes(w).some((i) => i !== b.x.at && isFree(w, i))) {
      b.x.runs++;
      sneak(w, b, "dash", DASH);
      return;
    }
    if (!busy) b.x.rest -= STEP;
    if (b.x.rest > 0 || waitsForHim(w, b) || b.x.pants) return;
    const p = bossPrey(w).pos;
    const dx = p[0] - b.pos[0];
    const dz = p[2] - b.pos[2];
    const l = hyp(dx, dz) || 1;
    const dur = Math.max(1.6, w.tune.bossWarn);
    b.x.m0 = warnLine(w, b.pos, b.pos[0] + (dx / l) * laneTo(l), b.pos[2] + (dz / l) * laneTo(l), LANE.w, dur).id;
    go(b, "crouch", dur);
    tell(w, "crouch");
  },
  crouch(w, b) {
    b.x.clue = 2;
    const d = findWarning(w, b.x.m0);
    if (!d || d.shape.kind !== "line") {
      go(b, "hid");
      return;
    }
    const to = d.shape.to;
    // The line goes along with the hero only at first. Then it stays, so that whoever leaves it is safe.
    if (d.t < FOLLOWS) {
      const p = bossPrey(w).pos;
      const h = turnTo(headingOf(to[0] - b.pos[0], to[2] - b.pos[2]), headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 3 * STEP);
      const dx = Math.sin(h);
      const dz = -Math.cos(h);
      const l = Math.max(5, cast(w.ground, b.pos[0], b.pos[2], dx, dz, laneTo(flatDist(p, b.pos)), R, "walk"));
      to[0] = b.pos[0] + dx * l;
      to[2] = b.pos[2] + dz * l;
    }
    look(b, to[0], to[2]);
    if (b.t < b.dur) return;
    b.x.fx = b.pos[0];
    b.x.fz = b.pos[2];
    b.x.gx = to[0];
    b.x.gz = to[2];
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "shove");
    drop(w, b);
    place(w, b.x.at, 0);
    b.x.hide = 0;
    go(b, "charge", Math.max(TIME.charge, hyp(b.x.gx - b.x.fx, b.x.gz - b.x.fz) / LANE.speed));
    tell(w, "charge");
  },
  charge(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fx + (b.x.gx - b.x.fx) * k;
    b.pos[2] = b.x.fz + (b.x.gz - b.x.fz) * k;
    if (k < 1) return;
    b.x.tried++;
    go(b, "skid", TIME.skid);
    tell(w, "skid");
  },
  skid(w, b) {
    lookAtHero(w, b, 14);
    if (b.t < b.dur) return;
    b.x.at = -1;
    sneak(w, b);
  },
  found(w, b) {
    if (b.x.demo) look(b, active(w).pos[0], active(w).pos[2], 3);
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur) return;
    if (!b.x.demo) b.x.tried++;
    go(b, "huff", b.x.demo ? 9 : TIME.huff);
    tell(w, "huff");
  },
  huff(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur) return;
    sneak(w, b);
  },
  ruffled(w, b) {
    if (b.t > 0.6) lookAtHero(w, b, 4);
    if (b.t < b.dur) return;
    if (b.x.left > 0) {
      b.stage = turn(b) + 1;
      begin(w, b);
      return;
    }
    // Now nothing striped may be behind him: everybody has to see him.
    HANGS.forEach((_, i) => {
      roll(w, i, true);
      place(w, i, 0);
    });
    go(b, "dizzy", 7 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    if (b.t < 1) lookAtHero(w, b, 3);
    if (b.x.wakes) stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    b.x.wakes++;
    b.x.left = 1;
    tell(w, "wake");
    begin(w, b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
function begin(w: World, b: Boss): void {
  b.x.at = -1;
  b.x.try = b.x.tried = b.x.runs = b.x.pants = b.x.clue = b.x.laugh = 0;
  go(b, "twirl", TIME.twirl);
  b.x.told = 0;
}
/** The partner pulls the right cord. The kick is for the player. */
function lesson(w: World, b: Boss): void {
  if (!b.x.teach) {
    if (b.act !== "hid" || b.t < 1 || !wantsLesson(w, b)) return;
    beginLesson(b);
    b.x.lesson = 0;
    tell(w, "teach");
    return;
  }
  b.x.lesson += STEP;
  const u = teacherOf(w);
  if (!u || b.act !== "hid" || b.x.lesson > LESSON) {
    b.x.teach = 0;
    return;
  }
  if (flatDist(u.pos, HANGS[b.x.at].cord) > 1.6 || b.x.lesson < 1.2) return;
  b.x.teach = 0;
  reveal(w, b);
}

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = [];

export const crest: BossRules = {
  progress: ["found", "feather", "bare", "decoy"],
  intro: TIME.enter + TIME.demoSneak + TIME.demoHid + TIME.demoFound + TIME.demoHuff + 0.1,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    // The show is always at the left: at the right the buttons would hide it.
    const side = 2;
    HANGS.forEach((_, i) => {
      // After the show the left one is rolled up. The short entrance starts like that.
      const up = i === 2 ? !!w.state.brief : i !== 3;
      roll(w, i, up);
      if (up && i === 2) w.state.props[i].on = 1;
      place(w, i, 0);
    });
    return {
      id: "crest", pos: [p[0], 0, p[2] - 4], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: w.state.brief ? TIME.brief : TIME.enter, size: 1, solid: 0,
      x: {
        left: FEATHERS + 1 - stage, at: side, hide: 0, clue: 0, pants: 0, demo: 0, m0: 0, tx: a.pos[0], tz: a.pos[2], fx: 0, fz: 0, gx: 0, gz: 0, seen: 0, waits: 0, wakes: 0, try: 0, tried: 0, runs: 0, rest: REST[0], laugh: 0, lesson: 0, told: 1, ...aidX(),
      },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    b.x.hide = 0;
    begin(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepBanners(w);
    if (w.state.phase === "boss" && (HIDES.has(b.act) || b.act === "dash")) b.x.try += STEP;
    if (b.x.laugh > 0) b.x.laugh = Math.max(0, b.x.laugh - STEP / 1.6);
    // Not in the first moment of the fight: the end of the show is still to be heard.
    if (!b.x.told && b.act === "twirl" && b.t > 0.2) {
      b.x.told = 1;
      tell(w, "twirl");
    }
    if (b.act === "enter" && !b.x.demo && !w.state.brief && b.t - STEP < 0.9 && b.t >= 0.9) tell(w, "tada");
    stepAid(w, b);
    lesson(w, b);
    ACTS[b.act](w, b);
    b.solid = b.act === "found" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.demo || !["hid", "crouch", "skid", "found", "huff"].includes(b.act)) return some;
    // Nobody can aim at what he does not see: until he giggles the ball goes to somebody else.
    if (HIDES.has(b.act) && b.x.clue < 2) return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    bodySpot.sure = b.act === "found";
    some.push(bodySpot);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!STANDS.has(b.act)) return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (!STANDS.has(b.act) || b.act === "ruffled" || b.act === "twirl" || b.x.demo || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "found") {
      say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
      hit(w, b);
      return "hit";
    }
    // He is a shield: it bounces off.
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    if (HIDES.has(b.act)) b.x.laugh = 1;
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.act !== "found" || b.x.demo || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
    hit(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    // While he stands there the kick is what helps.
    if (w.state.phase !== "boss" || ["twirl", "found", "ruffled"].includes(b.act)) return null;
    return cordAt(w, x, z, reach);
  },
  pull(w, id) {
    const b = boss(w);
    const i = -2 - id;
    if (i < 0 || i >= HANGS.length) return false;
    if (HIDES.has(b.act) && b.x.at === i) {
      if (b.act === "hid" && hammers(b) && w.cheek.vain >= LOUD) {
        roll(w, i, true);
        sneak(w, b, "dash", DASH);
      } else reveal(w, b);
      return true;
    }
    roll(w, i, true);
    if (w.state.props[i].left === 1) {
      tumble(w, i, true);
      tell(w, "decoy", HANGS[i].stand);
      return true;
    }
    b.x.tried++;
    b.x.laugh = 1;
    tell(w, "empty", HANGS[i].stand);
    // He was on his way there.
    if ((b.act === "sneak" || b.act === "dash") && b.x.at === i) sneak(w, b, b.act, b.act === "dash" ? DASH : RUN[turn(b)]);
    return true;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : cordOf(id)),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    // The friends keep off the line of sight to all banners that hang down, not only to his: they would give him away.
    if (b.act === "found" || b.act === "ruffled") shown.push(b.pos);
    else for (const i of downOnes(w)) shown.push(HANGS[i].stand);
    return shown;
  },
  /** The partner pulls the cord himself: in the show, and in a lesson. */
  across(w) {
    const b = boss(w);
    if (b.x.teach) return HANGS[b.x.at].cord;
    return w.state.phase === "bossIntro" && !w.state.brief && b.x.at >= 0 ? HANGS[b.x.at].cord : null;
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
    boss(w).pos[1] = 0;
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
    if (b.act === "found") return b.x.demo ? null : { hint: "kick", at: b.pos, first: true };
    if (!HIDES.has(b.act) || b.x.demo) return null;
    if (b.x.try < SIGN[turn(b)] && !(b.x.tried > 1 && b.x.try > 2) && !b.x.teach && !b.x.shows) return null;
    return { hint: "cord", at: HANGS[b.x.at].cord };
  },
};
