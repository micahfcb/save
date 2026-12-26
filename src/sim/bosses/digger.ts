/**
 * Digger Dan. A small digger with a hard hat and a sweet tooth for sand. He rolls after the played hero, and a ball does nothing to him: he is made of iron.
 * But iron sticks to a magnet. One hangs from the crane, its shadow shows where. So let him follow you under it and kick a pedal: he hangs in the air and kicks his tracks. Then kick him.
 * The magnet and the pedals are in ../magnet.ts.
 *
 * SIZE. 1 is about 2.3 m high. 0.45 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.3   he bursts out of a heap of sand. The whole entrance after a loss
 *   SHOW, in the intro, `x.demo` 1: he rolls under the magnet, the partner kicks a pedal, he hangs and wriggles, and comes loose again
 *   still       between two things
 *   drive       he rolls after his prey, for as long as it takes. Slowly while the magnet feels him
 *   scoop       shovel up over a hero who is near: a ring on the ground, then he digs (`dur` is the warning and 0.5)
 *   dump        from far away, from stage 2 on, and always at somebody at the rim, where he cannot go: a load of sand flies to a hero. The same ring
 *   munch 1.4   he eats what he has dug
 *   held 6.5    he hangs from the magnet. KICK HERE. A bomb counts too
 *   hurt 1      the kick has hit, and he falls into the sand
 *   loose 0.9   nobody has kicked: he comes loose and falls
 *   bonk 6      from stage 2 on: the magnet has met his wooden hat and does not hold him. He sees stars. PULL THE HAT OFF
 *   bare 0.9    a hat is off. In stage 3 there is one more under it
 *   rev 1.4     the next stage begins: he shakes the sand off and puts his wooden hats on
 *   dizzy       he can be lifted. Then carried, flying, jailed
 *
 * STAGES. 1: the magnet stands still in the middle. 2: it stands somewhere else, he throws sand, and he wears a wooden hat. 3: it goes round in a circle, and he wears two hats, one on the other.
 * HELP. aid.ts: after some time in vain he goes for the shiny magnet by himself, and the partner kicks the pedal. The magnet stays over him longer then.
 *
 * PARTS. 0 magnet, 1 and 2 pedals (see ../magnet.ts), 3 the wooden hats on his head: "none", "on" (`x.hats` of them). 4 the last one that was pulled off: "none", "off" (it flies away, `heading` is where to).
 *
 * X
 *   m0         id of the warning, or 0. prey: id of whom the shovel means
 *   demo       1 in the show
 *   rest, far  seconds until the next scoop, and how long his prey has been far away
 *   hats       wooden hats that he has on
 *   caught     so often he has hung there
 *   side, seen, waits   own memory: way round something, the last kick, seconds that he waits for a hero with full hands
 *   turn, wide, pace, and the rest of the magnet     see ../magnet.ts
 *   vain, mash, shows, due, teach   see ../aid.ts
 *
 * EVENTS { type: "boss", what }
 *   rise, roll (he starts to follow), warn, scoop (`pos`), dump, splat (the sand lands, `pos`), munch, pat (a ball in vain), hang, hurt, loose, thud (he meets the ground), bonk, hat (it is off), rev, wake, full (he can be lifted), teach, end.
 *   And those of the magnet: feel, press, drop, clamp, clang
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { MAGNET, magnetParts, magnetX, nearestPedal, pedalNear, pedalOn, pedalSpots, press, ready, setPart, stepMagnet, type Part, type Rig } from "../magnet.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, units, type World } from "../world.ts";
import { makeSpot, type BossRules, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";

const R = 1.25;
const SMALL = 0.45;
/** So far from the middle he may go. */
const OPEN = 9.8;
/** His roof, where the magnet holds him, and how high he hangs. */
export const TOP = 2.1;
const HANG = 1.7;
const HAT = -5;
const TIME = { enter: 1.3, pause: 0.5, munch: 1.4, held: 6.5, hurt: 1, loose: 0.9, bonk: 6, bare: 0.9, rev: 1.4, dig: 0.5 };
const SHOW = { speed: 6.2, press: 0.45, held: 1.5, whole: 6 };
/** Meters in a second. A hero runs 7.2. */
const DRIVE = { speed: 4.7, slow: 0.35, near: 2.3 };
const SCOOP = { near: 3, r: 2.4, warn: 1.6, follow: 2.6, rest: 3.4 };
const DUMP = { far: 8.5, after: 3, r: 2.3, behind: 0.8 };
/** The way of the magnet in each stage: how wide, and how fast it turns. */
const STAGES = [
  { wide: 0, turn: 0, pace: 0, dumps: false, hats: 0 },
  { wide: 5, turn: -1.9, pace: 0, dumps: true, hats: 1 },
  { wide: 4.6, turn: 0, pace: 0.45, dumps: true, hats: 2 },
];
/** For somebody who has tried in vain the magnet stays over him so much longer. */
const LONGER = 1.5;
const STAGGER = 1.6;

const boss = (w: World) => w.state.boss!;
const rigOf = (b: Boss) => b as unknown as Rig;
const magnet = (b: Boss): Part => b.parts![0];
const hat = (b: Boss): Part => b.parts![3];
const stageOf = (b: Boss) => STAGES[clamp(b.stage, 1, 3) - 1];
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
/** The magnet reaches for him only while he stands on the sand. */
const IRON = new Set(["still", "drive", "scoop", "dump", "munch"]);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function lookAt(b: Boss, p: V3, rate = 5): void {
  if (hyp(p[0] - b.pos[0], p[2] - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), rate * STEP);
}
/** How the magnet moves in this stage, and how many hats he has on. */
function setStage(b: Boss): void {
  const s = stageOf(b);
  b.x.wide = s.wide;
  b.x.pace = s.pace;
  b.x.turn = s.turn;
  b.x.hats = s.hats;
  setPart(hat(b), s.hats ? "on" : "none");
}
function drive(w: World, b: Boss): void {
  go(b, "drive");
  tell(w, "roll");
}
/** Where the ring belongs. A load of sand is meant for a place a little behind the hero, so the short way out of it leads to the middle and the magnet, not along the rim. */
function aimOf(act: string, p: V3): [number, number] {
  const k = act === "dump" ? 1 + DUMP.behind / Math.max(1, hyp(p[0], p[2])) : 1;
  return [p[0] * k, p[2] * k];
}
function warn(w: World, b: Boss, act: "scoop" | "dump", r: number): void {
  const p = act === "scoop" ? active(w) : bossPrey(w);
  b.x.prey = p.id;
  const dur = Math.max(1.4, SCOOP.warn * (w.tune.bossWarn / 1.6));
  const [x, z] = aimOf(act, p.pos);
  b.x.m0 = warnRing(w, x, z, r, dur).id;
  go(b, act, dur + TIME.dig);
  tell(w, "warn", p.pos);
}
function dropWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** The ring follows its prey and stops in time. When it is full the shovel or the sand lands there. */
function digs(w: World, b: Boss): void {
  const d = findWarning(w, b.x.m0);
  const p = w.byId.get(b.x.prey) ?? active(w);
  if (d) {
    if (d.dur - d.t > w.tune.commit + 0.5 && p.act !== "squashed") {
      const [x, z] = aimOf(b.act, p.pos);
      const dx = x - d.pos[0];
      const dz = z - d.pos[2];
      const step = Math.min(1, (SCOOP.follow * STEP) / (hyp(dx, dz) || 1));
      d.pos[0] += dx * step;
      d.pos[2] += dz * step;
    }
    lookAt(b, d.pos);
    if (d.t < d.dur) return;
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, b.act === "scoop" ? "scoop" : "sand");
    tell(w, b.act === "scoop" ? "scoop" : "splat", d.pos);
    dropWarning(w, b);
  }
  if (b.t < b.dur) return;
  b.x.again = SCOOP.rest * (w.tune.bossRest / 2.4);
  b.x.far = 0;
  go(b, "munch", TIME.munch);
  tell(w, "munch");
}
/** He falls from the magnet, which goes up again. */
function fall(w: World, b: Boss, act: string, dur: number): void {
  const m = magnet(b);
  if (m.act === "hold") setPart(m, "up", MAGNET.up);
  go(b, act, dur);
}
function falling(w: World, b: Boss): void {
  if (b.pos[1] <= 0) return;
  b.pos[1] = Math.max(0, b.pos[1] - (2 + b.t * 22) * STEP);
  if (b.pos[1] === 0) tell(w, "thud");
}
function hit(w: World, b: Boss): void {
  gotOn(b);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  fall(w, b, "hurt", TIME.hurt);
  tell(w, "hurt");
}
/** Somebody who is not the player kicks the pedal: the partner in the show and in a lesson. */
function mateSteps(w: World, b: Boss): void {
  const u = b.x.demo ? partnerOf(w) : teacherOf(w);
  const m = magnet(b);
  if (!u || m.act !== "feel" || m.t < SHOW.press) return;
  const i = pedalNear(rigOf(b), u.pos[0], u.pos[2], 2.6);
  if (!i && m.t < m.dur - 0.2) return;
  setAct(u, "kick", 0.35);
  press(w, rigOf(b), i || 2);
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAt(b, active(w).pos);
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    drive(w, b);
  },
  still(w, b) {
    lookAt(b, active(w).pos);
    if (b.t >= b.dur && w.state.phase === "boss" && !waitsForHim(w, b)) drive(w, b);
  },
  drive(w, b) {
    const m = magnet(b);
    const felt = m.act === "feel" || m.act === "drop";
    if (b.x.demo || b.x.teach) {
      if (!ready(m) && b.x.teach) return;
      lookAt(b, m.pos);
      glide(w, b, m.pos[0], m.pos[2], (b.x.demo ? SHOW.speed : DRIVE.speed) * (felt ? DRIVE.slow : 1), 0.4, R);
      mateSteps(w, b);
      return;
    }
    if (wantsLesson(w, b) && ready(m)) {
      beginLesson(b);
      tell(w, "teach");
      return;
    }
    const p = active(w);
    const d = flatDist(p.pos, b.pos);
    lookAt(b, p.pos);
    glide(w, b, p.pos[0], p.pos[2], DRIVE.speed * (felt ? DRIVE.slow : 1), DRIVE.near, R);
    b.x.again = Math.max(0, b.x.again - STEP);
    // At the edge of the open sand he can get no nearer. Then he throws in stage 1 too, or the rim would be a place where nothing happens.
    const edge = hyp(b.pos[0], b.pos[2]) > OPEN - 0.3 && d >= SCOOP.near;
    b.x.far = edge || d > DUMP.far ? b.x.far + STEP : 0;
    // Under the magnet he digs for nobody: whoever has brought him there gets time for the pedal.
    if (felt || flatDist(m.pos, b.pos) < 3.6 || b.x.again > 0) return;
    if (d < SCOOP.near) warn(w, b, "scoop", SCOOP.r);
    else if ((edge || stageOf(b).dumps) && b.x.far > DUMP.after) {
      warn(w, b, "dump", DUMP.r);
      tell(w, "dump");
    }
  },
  scoop: digs,
  dump: digs,
  munch(_w, b) {
    if (b.t >= b.dur) go(b, "still", 0.2);
  },
  held(w, b) {
    const m = magnet(b);
    // He turns on the magnet until his face is on the side of the player.
    lookAt(b, active(w).pos, 2.5);
    m.pos[1] += (TOP + HANG - m.pos[1]) * Math.min(1, STEP * 5);
    b.pos[0] = m.pos[0];
    b.pos[2] = m.pos[2];
    b.pos[1] = Math.max(0, m.pos[1] - TOP);
    if (b.t < b.dur) return;
    fall(w, b, "loose", TIME.loose);
    tell(w, "loose");
  },
  hurt(w, b) {
    falling(w, b);
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      setStage(b);
      go(b, "rev", TIME.rev);
      tell(w, "rev");
      return;
    }
    go(b, "dizzy", 7 + (b.x.shows ? 3 : 0) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  loose(w, b) {
    falling(w, b);
    if (b.t < b.dur) return;
    go(b, "still", b.x.demo ? 9 : TIME.pause);
  },
  bonk(w, b) {
    if (b.t < b.dur + (b.x.shows ? 3 : 0)) return;
    go(b, "still", TIME.pause);
  },
  bare(_w, b) {
    if (b.t >= b.dur) go(b, "still", 0.1);
  },
  rev(_w, b) {
    if (b.t >= b.dur) go(b, "still", 0.2);
  },
  dizzy(w, b) {
    stagger(w, b, STAGGER, R);
    if (b.t < b.dur) return;
    tell(w, "wake");
    go(b, "still", TIME.pause);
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

export const digger: BossRules = {
  intro: SHOW.whole,
  progress: ["hat"],
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    const b: Boss = {
      id: "digger", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, prey: a.id, demo: 0, hats: 0, again: 0, far: 0, caught: 0, side: 1, seen: 0, waits: 0, ...magnetX(), ...aidX() },
      parts: [...magnetParts(), { id: "hat", pos: [p[0], TOP, p[2]], heading: 0, act: "none", t: 0, dur: 0 }, { id: "hat-off", pos: [p[0], TOP, p[2]], heading: 0, act: "none", t: 0, dur: 0 }],
    };
    setStage(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    b.pos[1] = 0;
    // The show may have been skipped while he hung there.
    Object.assign(magnet(b), magnetParts()[0]);
    for (const i of [1, 2]) setPart(b.parts![i], "up");
    setStage(b);
    // He still stands where he hung in the show. The player shall see him come first, and lead him back.
    b.x.rest = 4;
    b.x.caught = 0;
    go(b, "still", TIME.pause);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    const m = magnet(b);
    // Whoever only hammers gets no help from the magnet: it does not feel him, and falls beside him.
    const iron = IRON.has(b.act) && !hammers(b) ? b.pos : null;
    const landed = stepMagnet(w, rigOf(b), iron, MAGNET.feel * (b.x.shows ? LONGER : 1) * (1 + 0.25 * Math.max(0, w.tune.ease)), TOP);
    if (landed === "clamp") {
      dropWarning(w, b);
      if (hat(b).act === "on") {
        go(b, "bonk", TIME.bonk);
        tell(w, "bonk");
      } else {
        setPart(m, "hold");
        b.x.caught++;
        go(b, "held", b.x.demo ? SHOW.held : TIME.held + (b.x.shows ? 2.5 : 0));
        tell(w, "hang");
      }
      b.x.teach = 0;
      w.stale = 0;
    }
    ACTS[b.act](w, b);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed" && b.act !== "held") {
      b.size = 1;
      if (w.state.phase !== "bossIntro") keepOpen(w, b.pos);
      // On the open sand only: behind the mats and the heaps he would get stuck, and nobody would see him.
      const far = hyp(b.pos[0], b.pos[2]) / OPEN;
      if (far > 1) {
        b.pos[0] /= far;
        b.pos[2] /= far;
      }
      pushOut(w.ground, b.pos, R);
    }
    const h = hat(b);
    if (h.act === "on") {
      h.pos[0] = b.pos[0];
      h.pos[1] = b.pos[1] + TOP;
      h.pos[2] = b.pos[2];
    }
    b.solid = b.act === "held" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (LIMP.has(b.act) || b.act === "enter" || b.act === "hurt" || b.x.demo) return some;
    const m = magnet(b);
    pedalSpots(w, rigOf(b), some);
    // While a pedal is worth it nothing else asks for a kick.
    if (m.act === "feel" || m.act === "drop") return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    bodySpot.sure = b.act === "held";
    some.push(bodySpot);
    return some;
  },
  bulks: () => [],
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.x.demo) return null;
    const i = pedalOn(rigOf(b), x, z, tx, tz);
    if (i && press(w, rigOf(b), i)) return "hit";
    const m = magnet(b).act;
    // He never stands in the way of a ball to a pedal.
    if (m === "feel" || m === "drop" || b.act === "hurt" || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "held") {
      hit(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.x.demo) return false;
    if (b.act === "held") {
      if (hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
      hit(w, b);
      return true;
    }
    const i = pedalNear(rigOf(b), x, z, r);
    return i > 0 && press(w, rigOf(b), i);
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    const far = hyp(b.pos[0] - x, b.pos[2] - z);
    if (b.act === "bonk" && hat(b).act === "on") return far < reach + 0.6 ? HAT : null;
    return b.act === "dizzy" && far < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  pull(w, id) {
    const b = boss(w);
    if (id !== HAT) return false;
    const h = b.parts![4];
    setPart(h, "off");
    h.pos = [b.pos[0], TOP, b.pos[2]];
    h.heading = headingOf(active(w).pos[0] - b.pos[0], active(w).pos[2] - b.pos[2]);
    b.x.hats--;
    if (!b.x.hats) setPart(hat(b), "none");
    gotOn(b);
    go(b, "bare", TIME.bare);
    tell(w, "hat", h.pos);
    return true;
  },
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** The partner waits beside a pedal, in the show and in a lesson. */
  across(w, u) {
    const b = boss(w);
    if (!(b.x.demo || b.x.teach || (w.state.phase === "bossIntro" && !w.state.brief))) return null;
    const p = b.x.teach && flatDist(b.parts![1].pos, u.pos) < flatDist(b.parts![2].pos, u.pos) ? b.parts![1].pos : b.parts![2].pos;
    place[0] = p[0] * 1.05;
    place[2] = p[2] + 1.9;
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
    if (b.act === "held" && !b.x.demo) return { hint: "kick", at: b.pos, first: true };
    if (b.act === "bonk") return { hint: "hat", at: b.pos, first: true };
    if (b.x.demo || LIMP.has(b.act) || !IRON.has(b.act)) return null;
    const m = magnet(b);
    if (m.act === "feel" && !b.x.teach) return { hint: "pedal", at: nearestPedal(w, rigOf(b)), first: true };
    // Bring him here: until it has worked twice, and whenever the player gets no further.
    if (m.act === "swing" && b.act === "drive" && !b.x.teach && (b.x.caught < 2 || b.x.vain > 20)) return { hint: "under", at: [m.pos[0], 0, m.pos[2]] };
    return null;
  },
};
