/**
 * Dough Don, a donut who thinks he is too good for sugar. He is as round as a wheel: a kick rolls him away from the one who kicked, straight into what stands behind him.
 * So the hero walks round him until the right machine is behind him, and kicks: glaze, sprinkles, box. Out of the box he comes with a ribbon, offended and delicious. Kick him then.
 *
 * ACTS (boss.act). `dur` is the full length.
 *   enter 1.1   he rolls in. The whole entrance after a loss
 *   stand       he poses. KICK: he rolls. `x.aim` says where to
 *   roll        on his edge into `x.into` (a machine, or -1: over the open floor)
 *   coat 1.1    he is in a machine that he needs: glaze runs over him, or sprinkles fall. Its part has the act "work"
 *   pack 1.9    he is in the box: lid down, it shakes, a ribbon ties itself round it, POP
 *   refuse 0.9  he does not need this one now: sprinkles bounce off, the box spits him out. Part "refuse"
 *   bonk 0.9    the shutter is down (stage 3), or the machine is off (stage 1)
 *   tumble 0.9  he rolled over the open floor and fell on his side
 *   out         he rolls home
 *   whirl 0.9   somebody only hammers the button: he spins like a coin and goes nowhere
 *   ribbon 6.5  he stands there with a bow and cannot move his arms: KICK HERE. A bomb counts too
 *   untie 0.9   nobody has kicked. He needs the box again
 *   hurt 1.3    `x.lost` 1: hat, 2: sunglasses, 3: everything
 *   shake 0.9   like a wet dog: glaze and sprinkles fly off, he is plain again. Between the stages, and at the end of the show
 *   rev         on his edge, he spins on the spot: a line on the ground. KICK works too
 *   dash        he rolls along the line, then `out`
 *   aimhop, hop he jumps into a ring on the ground (from stage 2 on), then `out`
 *   dizzy, carried, flying, jailed
 *
 * PARTS  [0] glaze [1] sprinkle [2] box. act: open, shut (stage 3: the shutter is down), off (stage 1: the sprinkles rest), work, refuse, move (they change places).
 * X  step (how many are done), glaze, sprinkle, bow (0 or 1: what sticks to him), aim (the machine a kick would roll him into now, -1 none, 3 no kick possible), way (that heading), into, right (1: `aim` is the one he needs),
 *    lost, show, clock (the shutters), fx fz tx tz (from and to of a way), m0, turn, seen, waits, next, prey, and those of aid.ts
 * EVENTS { type: "boss", what }: rise, roll, glaze, sprinkle, pack, pop, refuse, bonk, tumble, whirl, ribbon, untie, hurt, shake, move, rev, dash, aimhop, hop, land, teach, wake, full, shut, open, end
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { canKick } from "../ball.ts";
import { hitHero } from "../caught.ts";
import { makeDizzy } from "../crooks/state.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { cast, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { AT, BOX, GLAZE, HOME, ORDER, SLOTS, SPRINKLE, behind, machineAt, wantedOf } from "./dough-machine.ts";
import { keepOpen } from "./move.ts";

const TIME = { enter: 1.1, coat: 1.1, pack: 1.9, refuse: 0.9, bonk: 0.9, tumble: 0.9, whirl: 0.9, ribbon: 6.5, untie: 0.9, hurt: 1.3, shake: 0.9, move: 1.1, rev: 1.6, hop: 0.6 };
const SHOW = { coat: 0.95, shake: 0.8 };
const R = 1.3, SMALL = 0.5, MASH = 4.4;
/** Kicked, home again, and at the hero, faster in each stage. */
const SPEED = { roll: 12.5, out: 10.5, dash: [14, 16, 18] };
const DASH = { w: 2.4, more: 3, near: 11, less: 0.9, most: 23 };
const HOP = { r: 2.5, up: 4.2 };
/** Stage 3: so long the shutters are up and down. The machines take turns, and a shutter waits for whoever rolls already. */
const GATE = { open: 4.2, shut: 2.2 };
/** Help after 20 s in vain: he is quick to understand, and long to walk round. */
const HELP = 20;

const boss = (w: World) => w.state.boss!;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
/** He stands or spins on the spot: a kick rolls him. */
const LOOSE = new Set(["stand", "rev", "aimhop"]);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const mashes = (w: World, b: Boss) => w.cheek.vain >= MASH || hammers(b);
const face = (w: World, b: Boss, rate = 6) => {
  const a = active(w).pos;
  if (flatDist(a, b.pos) > 0.5) b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), rate * STEP);
};
function on(b: Boss): void {
  gotOn(b);
  b.x.due = Math.min(b.x.due, HELP);
}
function dropWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- The machines

/** All stand where they belong in this stage. */
function lay(b: Boss): void {
  b.parts!.forEach((m, i) => {
    m.pos[0] = SLOTS[AT[b.stage - 1][i]][0];
    m.pos[2] = SLOTS[AT[b.stage - 1][i]][2];
    go(m, b.stage === 1 && i === SPRINKLE ? "off" : "open");
  });
  b.x.clock = 0;
}
function stepMachines(w: World, b: Boss): void {
  b.x.clock += STEP;
  b.parts!.forEach((m, i) => {
    m.t += STEP;
    if (m.act === "move") {
      const from = SLOTS[AT[b.stage - 2][i]], to = SLOTS[AT[b.stage - 1][i]], k = clamp(m.t / m.dur, 0, 1), e = k * k * (3 - 2 * k);
      m.pos[0] = from[0] + (to[0] - from[0]) * e;
      // One goes before the other.
      m.pos[2] = from[2] + (to[2] - from[2]) * e + Math.sin(k * Math.PI) * (i === GLAZE ? 2.4 : -1.2);
      if (k === 1) go(m, "open");
      return;
    }
    if ((m.act === "work" || m.act === "refuse") && m.t >= m.dur) go(m, "open");
    if (b.stage < 3 || (m.act !== "open" && m.act !== "shut") || b.x.show || w.state.phase !== "boss") return;
    const shut = (b.x.clock + i * 2.1) % (GATE.open + GATE.shut) > GATE.open && !(b.act === "roll" && b.x.into === i) && b.act !== "ribbon";
    if (shut === (m.act === "shut")) return;
    go(m, shut ? "shut" : "open");
    if (i === wantedOf(b)) tell(w, m.act, m.pos);
  });
}

// --- The kick: away from whoever kicked

/** He rolls to (x, z). */
function send(b: Boss, act: string, x: number, z: number, speed: number): void {
  b.x.fx = b.pos[0];
  b.x.fz = b.pos[2];
  b.x.tx = x;
  b.x.tz = z;
  go(b, act, Math.max(0.12, hyp(x - b.pos[0], z - b.pos[2]) / speed));
}
/** True when he has arrived. */
function move(b: Boss): boolean {
  const k = clamp(b.t / b.dur, 0, 1);
  b.pos[0] = b.x.fx + (b.x.tx - b.x.fx) * k;
  b.pos[2] = b.x.fz + (b.x.tz - b.x.fz) * k;
  return k === 1;
}
function roll(w: World, b: Boss, heading: number): void {
  const i = machineAt(b, heading);
  dropWarning(w, b);
  b.pos[1] = 0;
  b.x.into = i;
  if (i >= 0) {
    const m = b.parts![i];
    // Before a closed shutter he stops.
    const d = flatDist(b.pos, m.pos) || 1, k = m.act === "open" ? 1 : Math.max(0, d - 2.3) / d;
    send(b, "roll", b.pos[0] + (m.pos[0] - b.pos[0]) * k, b.pos[2] + (m.pos[2] - b.pos[2]) * k, SPEED.roll);
  } else {
    const far = cast(w.ground, b.pos[0], b.pos[2], dirX(heading), dirZ(heading), 6.5, 1, "walk"), to: V3 = [b.pos[0] + dirX(heading) * far, 0, b.pos[2] + dirZ(heading) * far];
    keepOpen(w, to);
    send(b, "roll", to[0], to[2], SPEED.roll);
  }
  b.heading = headingOf(b.x.tx - b.pos[0], b.x.tz - b.pos[2]);
  tell(w, "roll");
}
/** The kick or the bomb has met him. True when it counts. */
function kicked(w: World, b: Boss, heading: number): boolean {
  if (b.act === "ribbon") {
    on(b);
    b.x.lost = b.stage;
    b.x.waits = 0;
    go(b, "hurt", TIME.hurt);
    say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
    tell(w, "hurt");
    return true;
  }
  if (!LOOSE.has(b.act)) return false;
  if (mashes(w, b)) {
    dropWarning(w, b);
    go(b, "whirl", TIME.whirl);
    tell(w, "whirl");
    return false;
  }
  roll(w, b, heading);
  return true;
}
/** He has rolled into something. */
function arrive(w: World, b: Boss): void {
  const i = b.x.into, m = b.parts![i];
  if (!m) {
    go(b, "tumble", TIME.tumble);
    tell(w, "tumble");
    return;
  }
  if (m.act !== "open") {
    go(b, "bonk", TIME.bonk);
    tell(w, "bonk");
    return;
  }
  if (i !== wantedOf(b)) {
    go(b, "refuse", TIME.refuse);
    go(m, "refuse", TIME.refuse);
    tell(w, "refuse", m.pos);
    return;
  }
  if (!b.x.show) on(b);
  b.x.step++;
  if (i === BOX) {
    go(b, "pack", TIME.pack);
    go(m, "work", TIME.pack);
    tell(w, "pack", m.pos);
    return;
  }
  if (i === GLAZE) b.x.glaze = 1;
  else b.x.sprinkle = 1;
  go(b, "coat", b.x.show ? SHOW.coat : TIME.coat);
  go(m, "work", b.dur);
  tell(w, i === GLAZE ? "glaze" : "sprinkle", m.pos);
}
const home = (b: Boss) => send(b, "out", HOME[0], HOME[2], SPEED.out);

// --- His attacks

function stand(w: World, b: Boss, first = 1): void {
  b.pos[1] = 0;
  go(b, "stand");
  b.x.next = (2.6 + w.tune.bossGap * 1.6) * first;
}
function rev(w: World, b: Boss): void {
  go(b, "rev", Math.max(TIME.rev, w.tune.bossWarn));
  b.x.prey = bossPrey(w).id;
  b.x.m0 = warnLine(w, b.pos, b.pos[0], b.pos[2] + 1, DASH.w, b.dur).id;
  point(w, b);
  tell(w, "rev");
}
function point(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  if (m?.shape.kind !== "line") return;
  const a = (w.byId.get(b.x.prey) ?? active(w)).pos, x = a[0] - b.pos[0], z = a[2] - b.pos[2], d = hyp(x, z) || 1;
  b.heading = turnTo(b.heading, headingOf(x, z), 9 * STEP);
  const far = Math.max(2, cast(w.ground, b.pos[0], b.pos[2], x / d, z / d, Math.min(DASH.most, d + (d < DASH.near ? DASH.more : DASH.less)), 1, "ball"));
  b.x.tx = b.pos[0] + (x / d) * far;
  b.x.tz = b.pos[2] + (z / d) * far;
  m.shape.to[0] = b.x.tx;
  m.shape.to[2] = b.x.tz;
}
function aimHop(w: World, b: Boss): void {
  const p = bossPrey(w).pos, to: V3 = [p[0], 0, p[2]];
  keepOpen(w, to);
  go(b, "aimhop", Math.max(TIME.rev, w.tune.bossWarn));
  b.x.tx = to[0];
  b.x.tz = to[2];
  b.x.m0 = warnRing(w, to[0], to[2], HOP.r, b.dur + TIME.hop).id;
  tell(w, "aimhop", to);
}
function strikes(w: World, b: Boss, cause: "dash" | "hop", near: number): void {
  const m = findWarning(w, b.x.m0);
  if (m) for (const u of units(w)) if (flatDist(u.pos, b.pos) < near && covers(m, u.pos[0], u.pos[2])) {
    if (u.side === "hero") hitHero(w, u, cause);
    else if (isAwake(u)) makeDizzy(w, u);
  }
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[0] = HOME[0] - 15 * (1 - k) ** 1.6;
    b.pos[2] = HOME[2];
    b.heading = k < 0.86 ? Math.PI / 2 : turnTo(b.heading, Math.PI, 14 * STEP);
    if (b.t >= b.dur) stand(w, b, 1.2);
  },
  stand(w, b) {
    face(w, b);
    if (b.x.show) {
      if (b.x.step === 0 && b.t > 0.55) roll(w, b, headingOf(b.parts![GLAZE].pos[0] - b.pos[0], b.parts![GLAZE].pos[2] - b.pos[2]));
      else if (b.x.step > 0 && b.t > 0.35) shake(w, b);
      return;
    }
    if (lesson(w, b) || b.t < b.x.next || waitsForHim(w, b)) return;
    b.x.turn++;
    if (b.stage > 1 && b.x.turn % 2 === 0) aimHop(w, b);
    else rev(w, b);
  },
  roll(w, b) {
    const there = move(b);
    // Whoever of the bad guys stands in his way falls over.
    for (const u of units(w)) if (u.side === "crook" && isAwake(u) && flatDist(u.pos, b.pos) < R + 0.4) makeDizzy(w, u);
    if (there) arrive(w, b);
  },
  coat(_w, b) {
    if (b.t >= b.dur) home(b);
  },
  pack(w, b) {
    if (b.t < b.dur) return;
    b.x.bow = 1;
    tell(w, "pop");
    send(b, "out", HOME[0], HOME[2], 11);
  },
  refuse(_w, b) {
    if (b.t >= b.dur) home(b);
  },
  bonk(_w, b) {
    if (b.t >= b.dur) home(b);
  },
  tumble(_w, b) {
    if (b.t >= b.dur) home(b);
  },
  whirl(w, b) {
    if (b.t >= b.dur) stand(w, b, 0.7);
  },
  out(w, b) {
    b.heading = headingOf(b.x.tx - b.x.fx, b.x.tz - b.x.fz);
    // Out of the box he flies.
    if (b.x.bow) b.pos[1] = 2.6 * Math.sin(clamp(b.t / b.dur, 0, 1) * Math.PI);
    if (!move(b)) return;
    if (!b.x.bow) return stand(w, b);
    b.pos[1] = 0;
    b.heading = headingOf(active(w).pos[0] - b.pos[0], active(w).pos[2] - b.pos[2]);
    go(b, "ribbon", (mashes(w, b) ? 2.4 : TIME.ribbon + 1.5 * Math.min(2, b.x.shows)) + w.tune.dizzyMore);
    tell(w, "ribbon");
  },
  ribbon(w, b) {
    face(w, b, 3);
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur || (w.state.ball.state === "flying" && w.kick.at === BOSS)) return;
    b.x.waits = b.x.bow = 0;
    b.x.step = ORDER[b.stage - 1].length - 1;
    go(b, "untie", TIME.untie);
    tell(w, "untie");
  },
  untie(w, b) {
    if (b.t >= b.dur) stand(w, b);
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) return shake(w, b);
    go(b, "dizzy", 8 + Math.min(3, 1.5 * b.x.shows) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  shake(w, b) {
    if (b.t > b.dur * 0.3) b.x.glaze = b.x.sprinkle = b.x.bow = 0;
    if (b.t < b.dur) return;
    if (b.x.show) {
      stand(w, b);
      b.x.step = 9;
      b.act = "pose";
      return;
    }
    b.stage++;
    b.x.step = b.x.turn = 0;
    lay(b);
    if (b.stage === 3) {
      for (const i of [GLAZE, SPRINKLE]) {
        const p = SLOTS[AT[1][i]];
        b.parts![i].pos = at(p);
        go(b.parts![i], "move", TIME.move);
      }
      tell(w, "move");
    }
    stand(w, b, 1.5);
  },
  /** The show is over, and he waits. */
  pose(w, b) {
    face(w, b);
  },
  rev(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.45) point(w, b);
    if (b.t < b.dur) return;
    send(b, "dash", b.x.tx, b.x.tz, SPEED.dash[b.stage - 1]);
    tell(w, "dash");
  },
  dash(w, b) {
    const there = move(b);
    strikes(w, b, "dash", 2);
    if (!there) return;
    dropWarning(w, b);
    go(b, "tumble", 0.7);
    tell(w, "tumble");
  },
  aimhop(w, b) {
    b.heading = turnTo(b.heading, headingOf(b.x.tx - b.pos[0], b.x.tz - b.pos[2]), 9 * STEP);
    if (b.t < b.dur) return;
    const { tx, tz } = b.x;
    send(b, "hop", tx, tz, 99);
    b.dur = TIME.hop;
    tell(w, "hop");
  },
  hop(w, b) {
    b.pos[1] = HOP.up * Math.sin(clamp(b.t / b.dur, 0, 1) * Math.PI);
    if (!move(b)) return;
    b.pos[1] = 0;
    strikes(w, b, "hop", HOP.r + 0.5);
    dropWarning(w, b);
    go(b, "tumble", TIME.tumble);
    tell(w, "land");
  },
  dizzy(w, b) {
    pushOut(w.ground, b.pos, 1);
    b.pos[1] = 0;
    stagger(w, b, 0.9, 1);
    if (b.t < b.dur) return;
    // He gets loose, and needs the box again.
    b.x.bow = 0;
    b.x.lost = 2;
    b.x.step = ORDER[2].length - 1;
    home(b);
    tell(w, "wake");
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
function shake(w: World, b: Boss): void {
  go(b, "shake", b.x.show ? SHOW.shake : TIME.shake);
  tell(w, "shake");
}
/** The partner flies behind him and kicks him into the machine that he needs. */
function lesson(w: World, b: Boss): boolean {
  if (!b.x.teach) {
    if (!wantsLesson(w, b)) return false;
    beginLesson(b);
    b.t = 0;
  }
  const u = teacherOf(w);
  if (!u || b.t > 9) {
    b.x.teach = 0;
    return false;
  }
  const i = wantedOf(b), m = b.parts![i];
  if (b.t > 0.7 && m.act === "open" && flatDist(u.pos, behind(b, i)) < 1.4) {
    b.x.teach = 0;
    tell(w, "teach");
    roll(w, b, headingOf(m.pos[0] - b.pos[0], m.pos[2] - b.pos[2]));
  }
  return true;
}
/** Where a kick would roll him now. The picture shows it before the press. */
function preview(w: World, b: Boss): void {
  b.x.aim = 3;
  b.x.right = 0;
  if (!LOOSE.has(b.act) || b.x.show || w.state.target !== BOSS) return;
  const a = active(w).pos;
  b.x.way = headingOf(b.pos[0] - a[0], b.pos[2] - a[2]);
  b.x.aim = machineAt(b, b.x.way);
  b.x.right = b.x.aim === wantedOf(b) ? 1 : 0;
}

const some: Spot[] = [];
const him = makeSpot(BOSS);
him.r = R;
const solid: Bulk[] = [];
const body = makeBulk(0, R);
const shown: V3[] = [];

export const dough: BossRules = {
  intro: 6,
  progress: ["glaze", "sprinkle", "pack"],
  create(_w, stage) {
    const b: Boss = {
      id: "dough", pos: [HOME[0] - 15, 0, HOME[2]], vel: [0, 0, 0], heading: Math.PI / 2, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: ["glaze", "sprinkle", "box"].map((id) => ({ id, pos: [0, 0, 0] as V3, heading: 0, act: "open", t: 0, dur: 0 })),
      x: { step: 0, glaze: 0, sprinkle: 0, bow: 0, aim: 3, way: 0, into: -1, right: 0, lost: stage - 1, show: 1, clock: 0, fx: 0, fz: 0, tx: 0, tz: 0, m0: 0, turn: 0, seen: 0, waits: 0, next: 0, prey: 0, ...aidX(), due: HELP },
    };
    lay(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.show = b.x.step = b.x.turn = b.x.glaze = b.x.sprinkle = b.x.bow = 0;
    dropWarning(w, b);
    lay(b);
    b.pos[0] = HOME[0];
    b.pos[2] = HOME[2];
    stand(w, b, 1.3);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    stepMachines(w, b);
    if (!w.state.brief && b.act === "enter" && b.t <= STEP * 1.5) tell(w, "rise");
    ACTS[b.act](w, b);
    preview(w, b);
    const small = b.act === "dizzy" || b.act === "carried" || b.act === "flying";
    if (b.act !== "jailed") b.size += ((small ? SMALL : 1) - b.size) * Math.min(1, STEP * (small ? 9 : 5));
    b.solid = b.act === "ribbon" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.show || w.state.phase !== "boss" || (!LOOSE.has(b.act) && b.act !== "ribbon")) return some;
    him.x = b.pos[0];
    him.z = b.pos[2];
    some.push(him);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!LOOSE.has(b.act) && b.act !== "ribbon" && b.act !== "pose" && b.act !== "whirl") return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.x.show || b.x.seen === w.kick.id || b.pos[1] > 1.5 || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    const was = b.act;
    if (kicked(w, b, headingOf(tx - x, tz - z))) {
      if (was !== "ribbon") say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    if (b.x.show || LIMP.has(b.act) || (aimed !== BOSS && hyp(b.pos[0] - x, b.pos[2] - z) > r + 0.8)) return false;
    const a = active(w).pos;
    return kicked(w, b, headingOf(b.pos[0] - a[0], b.pos[2] - a[2]));
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (LOOSE.has(b.act) || b.act === "ribbon") shown.push(b.pos);
    return shown;
  },
  /** In the show and in a lesson the partner stands behind him. */
  across(w) {
    const b = boss(w);
    if (b.x.show ? w.state.brief || b.x.step > 0 || b.act !== "stand" : !b.x.teach) return null;
    return behind(b, wantedOf(b));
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
    if (b.x.show) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "ribbon") return { hint: canKick(active(w)) ? "kick" : "stick", at: b.pos, first: true };
    if (!LOOSE.has(b.act)) return null;
    const i = wantedOf(b);
    if (!b.x.right) return { hint: "behind", at: behind(b, i) };
    return b.parts![i].act === "open" ? { hint: "roll", at: b.pos, first: true } : { hint: "gate", at: b.parts![i].pos };
  },
};
