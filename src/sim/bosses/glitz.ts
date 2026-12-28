/**
 * Madame Glitz, a pink disco ball with a very high wig. A spotlight wanders over the floor, and she cannot help it: she has to dance in it.
 * Alone she only shows off. Whoever stays in the light with her becomes her partner: little stars at the edge of the light come on, one after the other. When all are on, she takes the hero by the hands,
 * and the two twirl until she does not know any more where the floor is. One kick then, and something of her finery flies off. Three times, and she can be lifted.
 *
 * SIZE. About 3.4 m high with the wig, `pos` is her middle on the ground, `size` 1, and 0.5 while she is dizzy and carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   SHOW, in the intro, `x.demo` 1: `enter` 1.2 the light comes on, she steps into it and curtsies. `dance` with the partner, who comes into the light, and the stars come on fast. `twirl` 1.4 the two. `woozy` 1.1.
 *                After a loss only `rise`, 1.1 s
 *   dance        she dances in the light, on its far side and across from the hero. As long as he is in it too the stars come on
 *   point 0.9    stage 3: another light has come on, she sees it and points at it. Then
 *   leap 0.8     she leaps into it, `vel` her way. The old one goes out
 *   strike       a ring on the ground, and a mirror ball comes down on it (`dur` is the warning and 0.4). She dances on meanwhile
 *   twirl 2.2    hand in hand with the hero, round and round. x.who is his id
 *   woozy 6      KICK HERE. A bomb counts too
 *   regain 0.9   nobody has kicked: she shakes her head and has her pose again
 *   hurt 1.3     kicked. After the first one her skirt flies up, after the second one her bow is off, after the third one the wig
 *   dizzy        small, she can be lifted. Then carried, flying, jailed
 *
 * STAGES. 1: one light, slow. 2: in the middle of the dance it stands still for a moment and goes the other way. 3: twice she leaps into another light.
 *
 * PARTS. 0 and 1 the lights, see glitz-light.ts. 2 "ball": the mirror ball, act off, hangs, falls 0.35, lies 0.8.
 *
 * X
 *   fill         0 to 1: how many stars at the edge of the light are on
 *   both         1: the hero is in the light with her
 *   cur          which of the lights is hers, 0 or 1
 *   who          the hero with whom she twirls, or 0
 *   turnA        how far the two have twirled, in radians
 *   m0           id of the warning, or 0
 *   demo         1 in the show
 *   (own memory: seen, waits, next, away, turns, open, ax, az, and those of aid.ts)
 *
 * EVENTS { type: "boss", what }
 *   rise, light (one comes on), join (the hero is in the light with her now), star (one more is on, `x.fill` says how many of 12), turnback (the light goes the other way), point, leap, land,
 *   warn, drop (the mirror ball falls), crash, twirl, woozy, regain, hurt, full (she can be lifted), teach, pat (a kick in vain), end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { PLACES } from "../../worlds/glitterhall.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, partnerOf, say, setAct, units, type Body, type World } from "../world.ts";
import { makeSpot, type BossRules, type Spot } from "./boss.ts";
import { comesOn, goalOf, inLight, lit, makeLight, put, wander, type Light } from "./glitz-light.ts";

const R = 1.05;
const SMALL = 0.5;
export const STARS = 12;
const TIME = { rise: 1.1, enter: 1.2, point: 0.9, leap: 0.8, twirl: 2.2, woozy: 6, regain: 0.9, hurt: 1.3, crash: 0.4, fall: 0.35, dizzy: 8 };
/** The show: how fast the stars come on, how long the twirl is, and the time after it. */
const SHOW = { need: 1.1, twirl: 1.4, woozy: 1.1 };
/** For each stage: seconds in the light with her until all stars are on, and how fast the light wanders. A hero runs 7.2 m a second. */
const NEED = [4.6, 6, 7];
const PACE = [1.45, 1.9, 1.75];
/** Whoever does nothing in the light is led along by her: this much of the way. */
const LEAD = [0.7, 0.5, 0.35];
/** Stage 3: when so much is done she leaps. */
const LEAPS = [0.34, 0.7];
const BALLS = { r: 1.9, first: 3, alone: 2.6, together: 5.6 };
/** Between the middle of the light and her, and in the twirl him. */
const STEPS = { her: 1.5, twirl: 0.62, him: 1.25, out: 3.4 };

const boss = (w: World) => w.state.boss!;
const light = (b: Boss, i = b.x.cur) => b.parts![i] as Light;
const mirror = (b: Boss) => b.parts![2];
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
/** She dances, and the light does what it wants. */
const DANCES = new Set(["dance", "strike"]);
function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function lookAt(b: Boss, p: V3, rate = 8): void {
  if (hyp(p[0] - b.pos[0], p[2] - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), rate * STEP);
}
/** Who dances with her now: in the show and in a lesson the partner, if he is in the light. */
function mate(w: World, b: Boss): Body | null {
  const l = light(b);
  const a = active(w);
  if (!b.x.demo && a.act !== "squashed" && inLight(l, a.pos)) return a;
  if (!b.x.demo && !b.x.teach) return null;
  const p = b.x.demo ? partnerOf(w) : teacherOf(w);
  return p && isFit(p) && inLight(l, p.pos) ? p : null;
}
function dropBall(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
  Object.assign(mirror(b), { act: "off", t: 0, dur: 0 });
}
/** A new dance: her light comes on not far from the hero. */
function newDance(w: World, b: Boss, fill = 0, quiet = false): void {
  const l = light(b);
  const a = active(w).pos;
  if (!lit(l)) {
    const spots = PLACES.map((_, i) => i).filter((i) => flatDist(PLACES[i], a) > 3.4);
    const best = spots.reduce((p, q) => (flatDist(PLACES[q], b.pos) + flatDist(PLACES[q], a) * 0.5 < flatDist(PLACES[p], b.pos) + flatDist(PLACES[p], a) * 0.5 ? q : p));
    comesOn(l, PLACES[best], best);
    if (!quiet) tell(w, "light", l.pos);
  } else put(l, "new", 0.8);
  l.goal = goalOf(w, l, a);
  b.x.fill = fill;
  b.x.turns = fill > 0.5 ? 1 : 0;
  b.x.next = BALLS.first + w.tune.bossRest * 0.5;
  b.x.both = b.x.away = 0;
  go(b, "dance");
}
function warn(w: World, b: Boss): void {
  const p = bossPrey(w);
  b.x.m0 = warnRing(w, p.pos[0], p.pos[2], BALLS.r, Math.max(1.3, w.tune.bossWarn)).id;
  Object.assign(mirror(b), { act: "hangs", t: 0, dur: 0, pos: at(p.pos) });
  go(b, "strike", Math.max(1.3, w.tune.bossWarn) + TIME.crash);
  tell(w, "warn", p.pos);
}
/**
 * She glides to her place in the light, on the other side of its middle than her partner, and never on the near side: the camera looks to the north while they dance (view.sheet in scene/bosses/glitz.ts),
 * so she would hide the light and him.
 */
function place(b: Boss, m: Body | null): void {
  const l = light(b);
  let x = m ? l.pos[0] - m.pos[0] : Math.sin(b.t * 0.9) * 0.7;
  let z = m ? l.pos[2] - m.pos[2] : -1;
  if (z > -0.3) {
    x = (x === 0 ? 1 : Math.sign(x)) * Math.max(Math.abs(x), 1);
    z = -0.3;
  }
  const d = hyp(x, z);
  x /= d;
  z /= d;
  const k = Math.min(1, STEP * 4.5);
  b.pos[0] += clamp(l.pos[0] + x * STEPS.her - b.pos[0], -1.6, 1.6) * k;
  b.pos[2] += clamp(l.pos[2] + z * STEPS.her - b.pos[2], -1.6, 1.6) * k;
}
function twirl(w: World, b: Boss, m: Body): void {
  const l = light(b);
  dropBall(w, b);
  put(l, "wait");
  b.x.who = m.id;
  b.x.teach = 0;
  b.x.fill = 1;
  b.x.turnA = headingOf(m.pos[0] - l.pos[0], m.pos[2] - l.pos[2]);
  b.x.ax = b.x.turnA;
  go(b, "twirl", b.x.demo ? SHOW.twirl : TIME.twirl);
  tell(w, "twirl", l.pos);
}
/** The partner goes to the light and dances. Then the child knows where. */
function lesson(w: World, b: Boss): void {
  if (b.x.teach) {
    b.x.took += STEP;
    if (b.x.took > 7 || !teacherOf(w)) b.x.teach = 0;
  } else if (b.act === "dance" && !b.x.both && wantsLesson(w, b)) {
    beginLesson(b);
    b.x.took = 0;
    tell(w, "teach");
  }
}
function dance(w: World, b: Boss): void {
  const l = light(b);
  const a = active(w);
  const m = mate(w, b);
  const i = clamp(b.stage, 1, 3) - 1;
  place(b, m);
  lookAt(b, m ? m.pos : a.pos, m ? 9 : 4);
  const both = m ? 1 : 0;
  if (both && !b.x.both) tell(w, "join", m!.pos);
  b.x.both = both;
  b.x.away = both ? 0 : b.x.away + STEP;
  if (m && l.act === "on" && m === a && w.stick === null && a.act !== "squashed") {
    // She leads.
    const h = headingOf(PLACES[l.goal][0] - l.pos[0], PLACES[l.goal][2] - l.pos[2]);
    a.pos[0] += Math.sin(h) * l.pace * LEAD[i] * STEP;
    a.pos[2] -= Math.cos(h) * l.pace * LEAD[i] * STEP;
    pushOut(w.ground, a.pos, 0.5);
  }
  if (!m) return;
  // In a lesson the partner gets only so far. The rest is for the child.
  const most = !b.x.demo && m !== a ? 0.4 : 1;
  const was = Math.floor(b.x.fill * STARS + 1e-6);
  if (b.x.fill < most) b.x.fill = Math.min(most, b.x.fill + STEP / (b.x.demo ? SHOW.need : NEED[i]));
  if (Math.floor(b.x.fill * STARS + 1e-6) > was) {
    tell(w, "star", m.pos);
    if (m === a) calmDown(w);
  }
}
/** What happens in the middle of a dance from the second stage on. */
function turnOf(w: World, b: Boss): boolean {
  const l = light(b);
  if (b.stage === 2 && b.x.turns < 1 && b.x.fill >= 0.45) {
    b.x.turns = 1;
    l.goal = goalOf(w, l, active(w).pos, true);
    put(l, "wait", 0.7);
    tell(w, "turnback", l.pos);
  }
  if (b.stage === 3 && b.act === "dance" && b.x.turns < 2 && b.x.fill >= LEAPS[b.x.turns]) {
    b.x.turns++;
    const next = light(b, 1 - b.x.cur);
    // Not far: he should see it, and get there in a second.
    const list = PLACES.map((p, i) => ({ i, d: flatDist(p, l.pos) })).filter((p) => p.d > 5.6).sort((p, q) => p.d - q.d);
    const to = list[Math.floor(w.rnd() * Math.min(2, list.length))].i;
    comesOn(next, PLACES[to], to, "wait", 0);
    next.heading = l.heading;
    next.goal = goalOf(w, next, active(w).pos);
    put(l, "wait");
    go(b, "point", TIME.point);
    tell(w, "light", next.pos);
    tell(w, "point");
    return true;
  }
  return false;
}
function hit(w: World, b: Boss): void {
  gotOn(b);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  put(light(b), "dim");
  go(b, "hurt", TIME.hurt);
  tell(w, "hurt");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    lookAt(b, active(w).pos);
  },
  enter(w, b) {
    lookAt(b, active(w).pos);
    if (b.t < b.dur) return;
    b.x.fill = 0;
    go(b, "dance");
  },
  dance(w, b) {
    dance(w, b);
    const m = mate(w, b);
    if (b.x.fill >= 1 && m && (m === active(w) || b.x.demo)) {
      twirl(w, b, m);
      return;
    }
    // The partner is lost on his way: the show goes on without him.
    if (b.x.demo) {
      if (b.t > 2.6) {
        b.x.fill = 1;
        go(b, "woozy", SHOW.woozy);
        tell(w, "woozy");
      }
      return;
    }
    if (turnOf(w, b) || b.x.teach || waitsForHim(w, b)) return;
    b.x.next -= STEP;
    if (b.x.next > 0 || (b.x.both && b.stage === 1)) return;
    if (!b.x.both && b.x.away < 1.6) return;
    warn(w, b);
  },
  strike(w, b) {
    dance(w, b);
    const d = findWarning(w, b.x.m0);
    const m = mirror(b);
    if (d) {
      m.pos = at(d.pos);
      if (m.act === "hangs" && d.dur - d.t <= TIME.fall) {
        Object.assign(m, { act: "falls", t: 0, dur: TIME.fall });
        tell(w, "drop", d.pos);
      }
      if (d.t < d.dur) return;
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "mirror");
      tell(w, "crash", d.pos);
      endWarning(w, b.x.m0);
      b.x.m0 = 0;
      Object.assign(m, { act: "lies", t: 0, dur: 0.8 });
    }
    if (b.t < b.dur) return;
    b.x.next = (b.x.both ? BALLS.together : BALLS.alone) + w.tune.bossRest * 0.5;
    go(b, "dance");
  },
  point(w, b) {
    lookAt(b, light(b, 1 - b.x.cur).pos, 12);
    if (b.t < b.dur) return;
    const to = light(b, 1 - b.x.cur).pos;
    b.x.ax = b.pos[0];
    b.x.az = b.pos[2];
    put(light(b), "dim");
    b.x.cur = 1 - b.x.cur;
    go(b, "leap", TIME.leap);
    b.vel = [(to[0] - b.pos[0]) / TIME.leap, 0, (to[2] - b.pos[2]) / TIME.leap];
    tell(w, "leap");
  },
  leap(w, b) {
    const to = light(b).pos;
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[0] = b.x.ax + (to[0] - b.x.ax) * k;
    b.pos[2] = b.x.az + (to[2] - b.x.az) * k;
    b.pos[1] = Math.sin(k * Math.PI) * 2;
    if (k < 1) return;
    b.pos[1] = 0;
    b.vel = [0, 0, 0];
    b.x.next = Math.max(b.x.next, 2.4);
    b.x.both = b.x.away = 0;
    put(light(b), "new", 1.1);
    go(b, "dance");
    tell(w, "land");
  },
  twirl(w, b) {
    const l = light(b);
    const u = w.byId.get(b.x.who) as Body | undefined;
    const k = clamp(b.t / b.dur, 0, 1);
    // Faster and faster, and at the end he hops out toward where he came from.
    b.x.turnA = b.x.ax + (k * k * 0.72 + k * 0.28) * Math.PI * 2 * Math.round(b.dur * 1.9);
    const x = Math.sin(b.x.turnA);
    const z = -Math.cos(b.x.turnA);
    const near = Math.min(1, b.t * 5);
    b.pos[0] += (l.pos[0] - x * STEPS.twirl - b.pos[0]) * near;
    b.pos[2] += (l.pos[2] - z * STEPS.twirl - b.pos[2]) * near;
    b.heading = b.x.turnA;
    if (u) {
      u.pos[0] += (l.pos[0] + x * STEPS.him - u.pos[0]) * near;
      u.pos[2] += (l.pos[2] + z * STEPS.him - u.pos[2]) * near;
      u.vel[0] = u.vel[2] = 0;
      u.heading = b.x.turnA + Math.PI;
      u.mind.safe = Math.max(u.mind.safe, 0.6);
      if (u.act !== "cheer") setAct(u, "cheer", 0);
    }
    if (k < 1) return;
    if (u) {
      u.pos[0] = l.pos[0] + x * STEPS.out;
      u.pos[2] = l.pos[2] + z * STEPS.out;
      pushOut(w.ground, u.pos, 0.6);
      setAct(u, "cheer", 0.35);
    }
    b.x.who = 0;
    b.x.waits = 0;
    go(b, "woozy", b.x.demo ? SHOW.woozy : TIME.woozy + 1.5 * Math.min(2, b.x.shows) + w.tune.dizzyMore);
    tell(w, "woozy");
  },
  woozy(w, b) {
    if (!b.x.demo) stagger(w, b, 1.4, R);
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.x.demo || b.t < b.dur) return;
    go(b, "regain", TIME.regain);
    tell(w, "regain");
  },
  regain(w, b) {
    if (b.t < b.dur) return;
    // Half of the stars stay on. For whoever only hammers, none.
    newDance(w, b, hammers(b) ? 0 : 0.5);
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      newDance(w, b);
      return;
    }
    go(b, "dizzy", TIME.dizzy + 1.5 * Math.min(2, b.x.shows) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.6, 1);
    if (b.t < b.dur) return;
    b.x.waits = 0;
    newDance(w, b, 0.5);
    tell(w, "regain");
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

const him = makeSpot(BOSS);
const some: Spot[] = [];
const show: V3[] = [];

export const glitz: BossRules = {
  progress: ["star", "twirl"],
  intro: 6,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    const brief = !!w.state.brief;
    const parts = [makeLight("light"), makeLight("light"), { ...makeLight("ball"), id: "ball" }];
    if (!brief) comesOn(parts[0], p, 0, "wait", 0);
    return {
      id: "glitz", pos: at(p), vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: brief ? "rise" : "enter", t: 0, dur: brief ? TIME.rise : TIME.enter, size: 1, solid: 0, parts,
      x: { fill: 0, both: 0, cur: 0, who: 0, turnA: 0, m0: 0, demo: brief ? 0 : 1, seen: 0, waits: 0, next: 0, away: 0, turns: 0, open: 0, took: 0, ax: 0, az: 0, ...aidX() },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.who = 0;
    b.pos[1] = 0;
    b.x.cur = 0;
    for (const i of [0, 1]) put(light(b, i), "off");
    newDance(w, b, 0, true);
    // Told in the first step of the fight, not in the last one before it.
    b.x.open = 1;
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    if (b.x.open && w.state.phase === "boss" && b.t > STEP * 1.5) {
      b.x.open = 0;
      tell(w, "light", light(b).pos);
    }
    stepAid(w, b);
    if (w.state.phase === "boss") lesson(w, b);
    for (const i of [0, 1]) wander(w, light(b, i), DANCES.has(b.act) && i === b.x.cur && !b.x.demo ? PACE[clamp(b.stage, 1, 3) - 1] : 0, active(w).pos);
    const m = mirror(b);
    m.t += STEP;
    if (m.act === "lies" && m.t >= m.dur) Object.assign(m, { act: "off", t: 0, dur: 0 });
    ACTS[b.act](w, b);
    const small = b.act === "dizzy" || b.act === "carried" || b.act === "flying";
    if (b.act !== "jailed") b.size += ((small ? SMALL : 1) - b.size) * Math.min(1, STEP * (small ? 9 : 6));
    if (!small && b.act !== "jailed") pushOut(w.ground, b.pos, R * 0.8);
    b.solid = b.act === "woozy" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (LIMP.has(b.act) || b.x.demo || b.act === "rise" || b.act === "twirl" || b.act === "hurt") return some;
    Object.assign(him, { x: b.pos[0], z: b.pos[2], r: R, sure: b.act === "woozy" });
    some.push(him);
    return some;
  },
  bulks: () => [],
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.act === "hurt" || b.act === "twirl" || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "woozy" && !b.x.demo) {
      hit(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.act !== "woozy" || b.x.demo || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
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
  /** Nobody stands in the light but the two. */
  show(w) {
    const b = boss(w);
    show.length = 0;
    for (const i of [0, 1]) if (lit(light(b, i))) show.push(light(b, i).pos);
    return show;
  },
  /** In the show and in a lesson the partner comes into the light. */
  across(w) {
    const b = boss(w);
    if (!b.x.teach && !(b.x.demo && w.state.phase === "bossIntro")) return null;
    const l = light(b).pos;
    return [l[0] + 1.1, 0, l[2] + 1.1];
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
    if (b.x.demo || LIMP.has(b.act)) return null;
    if (b.act === "woozy") return { hint: "kick", at: b.pos, first: true };
    if (b.act === "point" || b.act === "leap") return { hint: "light", at: light(b, b.act === "leap" ? b.x.cur : 1 - b.x.cur).pos, first: true };
    if (!DANCES.has(b.act)) return null;
    return b.x.both && inLight(light(b), active(w).pos) ? { hint: "stay", at: null } : { hint: "light", at: light(b).pos };
  },
};
