/**
 * The Octopus. A goalie with one huge eye and eight gloves, on the bar of a glass goal. A golden gong hangs behind him in the goal.
 * His eye follows the hero who is played, and all gloves are on that side. The partner waits on the other side: switch, and the far half is open.
 *
 * SIZE. The goal is 7 m wide. `pos` is the middle of its line on the ground, `heading` looks out of it. Size 0.42 when he is carried.
 * Sides are as somebody sees them who stands before the goal: -1 left, 1 right.
 *
 * ACTS (boss.act)
 *   rise 1.8, show 7 (intro, nobody can be hurt): `side` goes to a glass fish on the left, `open` is 1 from 4 s, event "demo" at 4.9 s when a pebble
 *                rings the gong. See SHOW. From round 2 on SHOW2: on the right, and sprinkles stick his gloves
 *   guard        eye and gloves follow the played hero at once
 *   aim -> slap 0.35     the hero is near: a warned lane, two gloves slap to its end
 *   aim -> throw         the hero is far, or he holds the ball: along the lane
 *   puff -> ink 0.4      stage 3, every second attack: a warned ring, 2.2 m around the watched hero
 *   peel 1.2     the suckers come off the floor. A gap only when nobody is left to switch to
 *   baffled      the player has switched: the far half is open for 5 s (4 s in round 2). Whoever is played now rings the gong: with a ball, or with a bomb that flies so far
 *   catch 1.2    a ball that he can reach: the gloves (`side`) are at `caught` after 0.3 s. Until then the ball stays where it came in
 *   yawn 6       nobody has rung the gong for a minute: he shuts his eye, and the half without gloves is open for whoever is played
 *   bong 1.2     a ball went past him. After the last one that he needs: dizzy, 2 m before the goal
 *   dizzy        then carried, flying, jailed, slip 1.2
 *
 * PARTS: "glove1" to "glove8" (ids -2 to -9), "gong" (id -10, the target when a kick counts), "float" (a glass ball that he throws).
 *
 * X: watch (id of the hero whom he watches), side (-1 to 1, middle of the gloves), open (-1, 0, 1), glue (seconds), ball (1: he holds it),
 *    sure (0 to 1: how far he has settled on the played hero. At 1 a switch fools him),
 *    caught (-1 to 1: where in the goal the last ball was caught, or bounced off in the other acts),
 *    hits, need (1, 2, 3: as the stage), place (0 to 2), tx, tz (end of the lane), m0 (its warning). Own memory: since, count, glued, seen, flies, inks, bored (seconds without a gong), lazy (seconds until he catches a ball again).
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { PLACES } from "../../worlds/mosaic.ts";
import { hitHero } from "../caught.ts";
import { breaks } from "../cheek.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { BALL } from "../tuning.ts";
import { sendHunter, win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, partnerOf, say, units, type Body, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const SMALL = 0.42;
const GONG = 8;
const FLOAT = 9;
export const GONG_ID = -2 - GONG;
/** Half the width of the goal. */
const HALF = 3.5;
const TIME = { rise: 1.8, show: 7, guard: 3.2, slap: 0.35, ink: 0.4, peel: 1.2, catch: 1.2, bong: 1.2, slip: 1.2 };
/** He falls for a switch after he has watched somebody so long, and when the new one is so much further to the other side. */
export const FOOL = { after: 1.5, apart: 3 };
/**
 * By round. `open`: so long the half is open after a switch. `sticky`: a bomb flies as far to the gloves as to the gong, and while they are glued
 * the sign asks for the hero with the ball. So a shot that comes late still helps. `glue`: so long they stick. `fans`: grabbers by stage.
 */
const ROUND = [
  { open: 5, sticky: false, glue: 4, fans: [0, 0, 1] },
  { open: 4, sticky: true, glue: 5, fans: [0, 0, 1] },
  { open: 3, sticky: true, glue: 5, fans: [0, 1, 1] },
];
const rule = (w: World) => ROUND[w.state.setup.round - 1];
/** So far a bomb flies to the gong. */
const LOB = 14;
/** So long after a catch every other ball only bounces off his gloves. */
const LAZY = 60;
const LANE = { w: 1.8, near: 9, past: 1, far: 26, speed: 15, hit: 0.9 };
const INK = 2.2;
/** So long without a gong, and he yawns. So nobody is ever stuck who does not find the switch, but he is much slower than with it. */
const YAWN = { after: 60, open: 6 };
/** So long without a finger is a break. */
const BREAK = 2;
/** Seconds of `show`: the gloves go to the fish, the other half is open, the pebble rings, and he looks ahead again. */
export const SHOW = { fish: 1, open: 4, bong: 4.9, end: 6 };
/** From round 2 on he finds the second fish at once, on the right. Then sprinkles stick his gloves there (`x.glue`, event "glue"), and the pebble rings on the left. */
export const SHOW2 = { second: 2.4, glue: 3.6 };
/** So fast the gloves swim to a ball, in halves of the goal per second, and until then it waits for them. */
const SWIM = { speed: 7, time: 0.3, hug: 0.2 };
/** Where the partner waits: before the goal, and to the side. */
const WAIT = { out: 9, side: 4 };

const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i] as Part;
const STANDS = new Set(["guard", "aim", "slap", "throw", "puff", "ink", "peel", "baffled", "catch", "yawn", "bong"]);
/** In these a switch can fool him. */
const LOOKS = new Set(["guard", "aim", "puff", "peel"]);
const stands = (b: Boss) => STANDS.has(b.act);
const early = (b: Boss) => b.act === "rise" || b.act === "show";
const kicker = (u: Body) => u.kind !== "sprinkle";

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
/** How far to the right of the middle somebody is, as seen from before the goal, and how far before it. */
const aside = (b: Boss, x: number, z: number) => -((x - b.pos[0]) * Math.cos(b.heading) + (z - b.pos[2]) * Math.sin(b.heading));
const before = (b: Boss, x: number, z: number) => (x - b.pos[0]) * dirX(b.heading) + (z - b.pos[2]) * dirZ(b.heading);
/** A place by these two. */
function place(b: Boss, side: number, out: number, to: V3, y = 0): V3 {
  to[0] = b.pos[0] - Math.cos(b.heading) * side + dirX(b.heading) * out;
  to[1] = y;
  to[2] = b.pos[2] - Math.sin(b.heading) * side + dirZ(b.heading) * out;
  return to;
}
const watched = (w: World, b: Boss): Body => w.byId.get(b.x.watch) ?? active(w);
function calm(w: World, b: Boss): void {
  endWarning(w, b.x.m0);
  b.x.m0 = b.x.flies = b.x.inks = 0;
  go(part(b, FLOAT), "none");
}
function guard(w: World, b: Boss, share = 1): void {
  // With few heroes left, or with one in danger, there is more time between two attacks.
  go(b, "guard", (TIME.guard + 0.8 * w.tune.ease) * share * Math.min(3.5, breaks(w)));
}
function stand(w: World, b: Boss, i: number): void {
  const p = PLACES[i];
  b.x.place = i;
  b.pos[0] = p.x;
  b.pos[1] = 0;
  b.pos[2] = p.z;
  b.heading = p.heading;
  b.size = 1;
  b.x.watch = w.state.active;
  b.x.since = b.x.side = b.x.glue = b.x.glued = 0;
}

// --- The eye

function look(w: World, b: Boss): void {
  const a = active(w);
  if (b.act === "yawn") return;
  if (b.act === "baffled") {
    // The lane from before the switch ends first.
    if (b.t < b.dur || b.x.glue > 0 || b.x.m0) return;
    b.x.watch = a.id;
    b.x.since = 0;
    tell(w, "found", a.pos);
    guard(w, b, 0.6);
    return;
  }
  if (a.id !== b.x.watch) {
    const old = w.byId.get(b.x.watch);
    const from = old ? aside(b, old.pos[0], old.pos[2]) : 0;
    const to = aside(b, a.pos[0], a.pos[2]);
    // Whoever was turned has not switched.
    if (old && isFit(old) && LOOKS.has(b.act) && b.x.since >= FOOL.after && !b.x.ball && Math.abs(to - from) >= FOOL.apart) {
      if (b.x.glue <= 0) b.x.side = to > from ? -1 : 1;
      // A lane that is drawn already stays, and the slap lands where nobody is played.
      go(b, "baffled", rule(w).open + 0.8 * Math.max(0, w.tune.ease));
      tell(w, "baffled");
      return;
    }
    b.x.watch = a.id;
    b.x.since = 0;
  }
  b.x.since += STEP;
  if (b.x.glue > 0) return;
  if (b.act === "catch") {
    b.x.side += clamp(b.x.caught - b.x.side, -STEP * SWIM.speed, STEP * SWIM.speed);
    return;
  }
  const want = clamp(aside(b, a.pos[0], a.pos[2]) / 2.5, -1, 1);
  b.x.side += clamp(want - b.x.side, -STEP * 4, STEP * 4);
}
/** Which half is free now. */
function free(w: World, b: Boss): number {
  if (b.act === "show" && b.t >= SHOW.open && b.t < SHOW.end) return rule(w).sticky ? -1 : 1;
  if (!stands(b) || b.act === "bong" || b.x.ball) return 0;
  const alone = b.act === "peel" && partnerOf(w) === undefined;
  if (b.act !== "baffled" && b.act !== "yawn" && b.x.glue <= 0 && !alone) return 0;
  return b.x.side > 0.3 ? -1 : b.x.side < -0.3 ? 1 : 0;
}

const behind = (b: Boss, u: Body) => before(b, u.pos[0], u.pos[2]) < 0.8;
/** The next place on the way round the goal: out beside it, and then to its front. */
function round(b: Boss, u: Body, to: V3): V3 {
  const side = aside(b, u.pos[0], u.pos[2]);
  const s = side < 0 ? -1 : 1;
  return Math.abs(side) < HALF + 1.4 ? place(b, s * (HALF + 2.4), before(b, u.pos[0], u.pos[2]) - 0.5, to) : place(b, s * (HALF + 1.8), 2.5, to);
}
/** Can this hero ring the gong now? Glued gloves are for a ball: a bomb needs a switch, so she cannot do it all alone. */
const rings = (b: Boss, u: Body) => stands(b) && b.x.open !== 0 && (kicker(u) || b.act === "baffled" || b.x.glue <= 0);
/** The gloves are stuck long enough for a ball, she is played, and the partner has one. */
function calls(w: World, b: Boss): boolean {
  const p = partnerOf(w);
  return b.x.glue > 1 && b.x.open !== 0 && !rings(b, active(w)) && !!p && kicker(p) && !behind(b, p);
}
/** How far he has settled: at 1 a switch fools him. */
function settled(w: World, b: Boss): number {
  const a = active(w);
  const p = partnerOf(w);
  if (!p || !LOOKS.has(b.act) || b.x.ball || a.id !== b.x.watch) return 0;
  const apart = Math.abs(aside(b, a.pos[0], a.pos[2]) - aside(b, p.pos[0], p.pos[2]));
  return Math.min(apart < FOOL.apart || behind(b, p) ? 0.9 : 1, b.x.since / FOOL.after);
}

// --- The lane

function point(w: World, b: Boss): void {
  const p = watched(w, b);
  const dx = p.pos[0] - b.pos[0];
  const dz = p.pos[2] - b.pos[2];
  const d = hyp(dx, dz) || 1;
  const want = b.x.flies ? Math.min(LANE.far, d + 4) : Math.min(LANE.near, d + LANE.past);
  const far = Math.max(2, cast(w.ground, b.pos[0], b.pos[2], dx / d, dz / d, want, 0.4, "ball"));
  b.x.tx = b.pos[0] + (dx / d) * far;
  b.x.tz = b.pos[2] + (dz / d) * far;
  const line = findWarning(w, b.x.m0);
  if (line?.shape.kind !== "line") return;
  line.shape.to[0] = b.x.tx;
  line.shape.to[2] = b.x.tz;
}
/** The next attack. In stage 3 lane and ring take turns, and while he holds the ball it is always the lane. */
function attack(w: World, b: Boss): void {
  b.x.count++;
  if (b.stage < 3 || b.x.count % 2 || b.x.ball) return aim(w, b);
  calm(w, b);
  const p = watched(w, b);
  b.x.inks = 1;
  go(b, "puff", w.tune.bossWarn + 0.3);
  b.x.m0 = warnRing(w, p.pos[0], p.pos[2], INK, b.dur).id;
}
function aim(w: World, b: Boss): void {
  calm(w, b);
  b.x.flies = b.x.ball || flatDist(watched(w, b).pos, b.pos) > LANE.near - 0.5 ? 1 : 0;
  go(b, "aim", Math.max(1.3, w.tune.bossWarn + 0.2));
  b.x.m0 = warnLine(w, b.pos, b.pos[0], b.pos[2], b.x.flies ? 1.5 : LANE.w, b.dur).id;
  point(w, b);
}
function strike(w: World, b: Boss): void {
  if (b.x.flies) {
    const f = part(b, FLOAT);
    go(f, "fly");
    f.pos[0] = b.pos[0];
    f.pos[1] = 1.6;
    f.pos[2] = b.pos[2];
    f.heading = headingOf(b.x.tx - b.pos[0], b.x.tz - b.pos[2]);
    tell(w, "throw");
    return;
  }
  const mark = findWarning(w, b.x.m0);
  const how = b.x.inks ? "ink" : "slap";
  if (mark) for (const u of units(w)) if (u.side === "hero" && covers(mark, u.pos[0], u.pos[2])) hitHero(w, u, how);
  tell(w, how, b.x.inks && mark ? mark.pos : [b.x.tx, 0, b.x.tz]);
  calm(w, b);
}
function stepFloat(w: World, b: Boss): void {
  const f = part(b, FLOAT);
  if (f.act !== "fly") return;
  const dx = b.x.tx - f.pos[0];
  const dz = b.x.tz - f.pos[2];
  const d = hyp(dx, dz);
  const go1 = Math.min(d, LANE.speed * STEP);
  if (d > 1e-6) {
    f.pos[0] += (dx / d) * go1;
    f.pos[1] += (0.55 - f.pos[1]) * 0.09;
    f.pos[2] += (dz / d) * go1;
  }
  if (b.x.ball) hold(w, f.pos);
  const line = findWarning(w, b.x.m0);
  for (const u of units(w)) if (u.side === "hero" && line && covers(line, u.pos[0], u.pos[2]) && hyp(u.pos[0] - f.pos[0], u.pos[2] - f.pos[2]) < LANE.hit) hitHero(w, u, "throw");
  if (d > go1 + 1e-6) return;
  if (b.x.ball) giveBack(w, b, BALL.back * 0.7);
  calm(w, b);
}

// --- The ball that he holds

function hold(w: World, p: V3): void {
  const ball = w.state.ball;
  w.kick.t = 0;
  ball.state = "returning";
  ball.back = 0;
  for (let i = 0; i < 3; i++) {
    ball.vel[i] = (p[i] - ball.pos[i]) / STEP;
    ball.pos[i] = p[i];
  }
}
function giveBack(w: World, b: Boss, dur: number): void {
  if (!b.x.ball) return;
  b.x.ball = 0;
  w.kick.t = 0;
  w.kick.dur = dur;
}
const chest: V3 = [0, 0, 0];

function ring(w: World, b: Boss): void {
  calm(w, b);
  b.x.hits++;
  b.x.glue = b.x.glued = b.x.bored = 0;
  go(b, "bong", TIME.bong);
  tell(w, "bong");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    if (b.t < b.dur) return;
    go(b, "show", TIME.show);
    tell(w, "show");
  },
  show(w, b) {
    const sticky = rule(w).sticky;
    const want = b.t < SHOW.fish || b.t > SHOW.end ? 0 : sticky && b.t > SHOW2.second ? 1 : -1;
    b.x.side += clamp(want - b.x.side, -STEP * 3, STEP * 3);
    if (sticky && b.t >= SHOW2.glue && b.t - STEP < SHOW2.glue) {
      b.x.glue = SHOW.end - SHOW2.glue;
      tell(w, "glue");
    }
    if (b.t >= SHOW.bong && b.t - STEP < SHOW.bong) tell(w, "demo", part(b, GONG).pos);
  },
  guard(w, b) {
    if (b.x.bored >= YAWN.after && b.x.glue <= 0) {
      b.x.bored = 0;
      if (Math.abs(b.x.side) < 0.6) b.x.side = b.x.side < 0 ? -0.6 : 0.6;
      go(b, "yawn", YAWN.open + 0.8 * Math.max(0, w.tune.ease));
      tell(w, "yawn");
      return;
    }
    if (b.t >= b.dur && b.x.glue <= 0 && w.state.phase === "boss" && active(w).act !== "squashed") attack(w, b);
  },
  aim(w, b) {
    if (b.dur - b.t > w.tune.commit) point(w, b);
    if (b.t < b.dur) return;
    strike(w, b);
    go(b, b.x.flies ? "throw" : "slap", TIME.slap);
  },
  puff(w, b) {
    if (b.t < b.dur) return;
    strike(w, b);
    go(b, "ink", TIME.ink);
  },
  ink(_w, b) {
    if (b.t >= b.dur) go(b, "peel", TIME.peel);
  },
  slap(_w, b) {
    if (b.t >= b.dur) go(b, "peel", TIME.peel);
  },
  throw(_w, b) {
    if (b.t >= b.dur && part(b, FLOAT).act !== "fly") go(b, "peel", TIME.peel * 0.5);
  },
  peel(w, b) {
    if (b.t < b.dur) return;
    b.x.glued = 0;
    guard(w, b);
  },
  baffled(w, b) {
    // The lane from before the switch comes to its end without him.
    const line = findWarning(w, b.x.m0);
    if (line && line.t >= line.dur && part(b, FLOAT).act !== "fly") strike(w, b);
  },
  yawn(w, b) {
    if (b.t < b.dur) return;
    b.x.watch = w.state.active;
    b.x.since = 0;
    guard(w, b, 0.6);
  },
  catch(w, b) {
    if (b.t < b.dur) return;
    if (b.stage === 1) {
      giveBack(w, b, 1);
      guard(w, b, 0.6);
    } else aim(w, b);
  },
  bong(w, b) {
    if (b.t < b.dur) return;
    if (b.x.hits < b.x.need) {
      b.x.watch = w.state.active;
      b.x.since = 0;
      guard(w, b);
      return;
    }
    place(b, 0, 2, b.pos);
    go(b, "dizzy", 6 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    if (b.t < b.dur) return;
    // All gongs of this stage again, so that chance does not add up. Whoever has only taken a break needs one.
    b.x.hits = w.cheek.idle > BREAK ? b.x.need - 1 : 0;
    tell(w, "wake");
    stand(w, b, b.x.place);
    guard(w, b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t < b.dur) return;
    if (b.stage >= 3) {
      if (w.state.phase !== "won") win(w);
      return;
    }
    b.stage++;
    b.x.hits = 0;
    b.x.need = b.stage;
    go(b, "slip", TIME.slip);
    tell(w, "slip");
  },
  slip(w, b) {
    if (b.t < b.dur) return;
    stand(w, b, (b.x.place + (w.rnd() < 0.5 ? 1 : 2)) % PLACES.length);
    guard(w, b);
    const fans = rule(w).fans[b.stage - 1];
    for (let i = 0; i < fans; i++) sendHunter(w, fans);
  },
};

const some: Spot[] = [];
const gong = makeSpot(GONG_ID);
const bunch = makeSpot(BOSS);
const net = makeBulk(HALF + 0.7, 1, 1.6);
const solid: Bulk[] = [];
const spot: V3 = [0, 0, 0];
const wait: V3 = [0, 0, 0];
const front: V3 = [0, 0, 0];

export const octopus: BossRules = {
  intro: TIME.rise + TIME.show,
  create(w, stage) {
    const p = PLACES[0];
    const make = (id: string): Part => ({ id, pos: [p.x, 1, p.z], heading: p.heading, act: "none", t: 0, dur: 0 });
    const b: Boss = {
      id: "octopus", pos: [p.x, 0, p.z], vel: [0, 0, 0], heading: p.heading, stage, act: "rise", t: 0, dur: TIME.rise, size: 1, solid: 0,
      parts: [...Array.from({ length: 8 }, (_, i) => make(`glove${i + 1}`)), make("gong"), make("float")],
      x: { watch: w.state.active, side: 0, open: 0, glue: 0, ball: 0, sure: 0, caught: 0, hits: 0, need: stage, place: 0, tx: 0, tz: 0, m0: 0, since: 0, count: 0, glued: 0, seen: 0, flies: 0, inks: 0, bored: 0, lazy: 0 },
    };
    return b;
  },
  begin(w) {
    const b = boss(w);
    if (!early(b)) return;
    calm(w, b);
    stand(w, b, 0);
    guard(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    if (stands(b)) b.x.bored += STEP;
    if (b.x.lazy > 0) b.x.lazy -= STEP;
    if (b.x.glue > 0) b.x.glue = Math.max(0, b.x.glue - STEP);
    if (stands(b) && b.act !== "bong") look(w, b);
    ACTS[b.act](w, b);
    stepFloat(w, b);
    if (b.x.ball && part(b, FLOAT).act !== "fly") {
      // From where it came in, to his chest when the gloves are there.
      const k = b.act === "catch" ? clamp((b.t - SWIM.time) / SWIM.hug, 0, 1) : 1;
      hold(w, place(b, b.x.caught * HALF * (1 - k) + b.x.side * 1.6 * k, 0.3 + 0.5 * k, chest, 0.6 + 1.2 * k));
    }
    b.x.open = free(w, b);
    b.x.sure = settled(w, b);
    b.solid = b.act === "dizzy" ? 1 : 0;
    // The gloves for the picture: four above four, in a bunch.
    for (let i = 0; i < 8; i++) place(b, b.x.side * 1.6 + ((i % 4) - 1.5) * 1.05, 0.3, part(b, i).pos, 0.8 + (i < 4 ? 0 : 1.2));
    place(b, b.x.open * 1.9, -0.6, part(b, GONG).pos, 1.5);
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    // From beside or behind the goal nobody can reach it.
    if (!stands(b) || behind(b, active(w))) return some;
    if (rings(b, active(w))) {
      place(b, b.x.open * 1.9, 0, spot);
      gong.x = spot[0];
      gong.z = spot[2];
      gong.r = 1;
      gong.far = LOB;
      some.push(gong);
      return some;
    }
    // The gloves. A ball is only caught. Sprinkles stick them to the frame, once after each attack.
    place(b, b.x.side * 1.6, 0, spot);
    bunch.x = spot[0];
    bunch.z = spot[2];
    bunch.r = 1.2;
    bunch.sure = !kicker(active(w)) && !b.x.glued && b.act !== "bong";
    bunch.far = rule(w).sticky ? LOB : undefined;
    some.push(bunch);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!stands(b) && b.act !== "show") return solid;
    net.x = b.pos[0];
    net.z = b.pos[2];
    net.heading = b.heading;
    solid.push(net);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if ((!stands(b) && b.act !== "show") || b.x.seen === w.kick.id) return null;
    const d0 = before(b, x, z);
    const d1 = before(b, tx, tz);
    // From behind he only hits the net.
    if (d0 < 0 && d1 >= 0 && Math.abs(aside(b, tx, tz)) < HALF) {
      b.x.seen = w.kick.id;
      say(w, { type: "ballBlocked", pos: [x, 0.45, z], why: "wall" });
      return "blocked";
    }
    if (d0 < 0.3 || d1 >= 0.3) return null;
    const k = (d0 - 0.3) / (d0 - d1);
    const side = aside(b, x + (tx - x) * k, z + (tz - z) * k);
    if (Math.abs(side) > HALF) return null;
    b.x.seen = w.kick.id;
    // The mark is a promise, also when the gloves come back while the ball flies.
    if (b.act !== "show" && b.act !== "bong" && !b.x.ball && (w.kick.at === GONG_ID || (b.x.open !== 0 && side * b.x.open > 0.2))) {
      say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 1 });
      ring(w, b);
      return "hit";
    }
    if (!b.x.ball) b.x.caught = side / HALF;
    // Soon after the last one he does not bother to catch it. So a finger that taps on and on neither feeds him nor keeps him from looking at the hero.
    if ((b.act !== "guard" && b.act !== "peel") || b.x.ball || b.x.lazy > 0) {
      say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
      return "blocked";
    }
    b.x.ball = 1;
    b.x.lazy = LAZY;
    go(b, "catch", TIME.catch);
    tell(w, "catch");
    return "swallowed";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    if (!stands(b) || b.act === "bong") return false;
    // As with the ball: the mark is a promise.
    if (aimed === GONG_ID && !b.x.ball) {
      ring(w, b);
      return true;
    }
    if (b.x.glued) return false;
    const s = place(b, b.x.side * 1.6, 0, spot);
    if (hyp(s[0] - x, s[2] - z) > r + 1.2) return false;
    if (b.act === "aim" || b.act === "puff") {
      calm(w, b);
      guard(w, b);
    }
    b.x.glue = rule(w).glue + w.tune.dizzyMore;
    b.x.glued = 1;
    tell(w, "glue");
    return true;
  },
  /** The partner waits on the other side, so that a switch opens the goal. */
  across(w, u) {
    const b = boss(w);
    if (!stands(b)) return null;
    const a = active(w);
    if (behind(b, u)) return round(b, u, wait);
    const mine = aside(b, a.pos[0], a.pos[2]);
    const own = aside(b, u.pos[0], u.pos[2]);
    const s = Math.abs(mine) > 1 ? -Math.sign(mine) : own >= 0 ? 1 : -1;
    return place(b, s * WAIT.side, WAIT.out, wait);
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : boss(w).parts![-2 - id].pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 2.4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", b.stage >= 3 ? 2.4 : 1.3);
    tell(w, b.stage >= 3 ? "end" : "shut");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (!stands(b)) return null;
    const a = active(w);
    if (b.x.sure === 1 || (rule(w).sticky && calls(w, b))) return { hint: "swap", at: b.pos, first: true };
    if (behind(b, a)) return { hint: "move", at: round(b, a, front), first: true };
    return rings(b, a) ? { hint: "goal", at: part(b, GONG).pos, first: true } : null;
  },
};
