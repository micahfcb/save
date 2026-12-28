/** Rattle Shark follows the sound of a kicked rattle. Roll it through the hoop, and he swims after it into the net. Kick him when he is stuck. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { CLAMS, LOOP, REEF, type Reef } from "../../worlds/rattlereef.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { kickToy, layOut, look, makeParts, meets, sendHome, set, standing, stepToy, swim, toySpot, TOY, toyX, type BossPart, type Toy } from "../rattle.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Spot } from "./boss.ts";
import { glide } from "./move.ts";

const TIME = { enter: 1.1, patrol: 6.5, follow: 5, thread: 0.48, stuck: 7, free: 0.68, hurt: 0.82, dizzy: 8 };
const RADIUS = 1.2, SMALL = 0.5, SPLASH = 2.3, FRONT = 2.2, BAG = 1.18;
const SPEED = [5.8, 6.6, 7.4];
const TOYS = [0, 2], SHELLS = [3, 4];
const SPARE: V3 = [4.7, 0, 1.1];
const CAN_RATTLE = new Set(["patrol", "listen", "aim", "splash"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const body = makeBulk(0, RADIUS);

type Shark = Boss & Toy;
const shark = (w: World) => w.state.boss as Shark;
const reefOf = (b: Boss): Reef => REEF[b.stage - 1];
const toyHome = (b: Boss, i: number): V3 => i === 2 ? SPARE : reefOf(b).toy;
const activeToy = (b: Shark) => b.parts[b.x.toy];
const canRattle = (b: Boss) => CAN_RATTLE.has(b.act);
const tell = (w: World, what: string, pos = shark(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: shark(w).stage });
const thing = (id: string): BossPart => ({ id, pos: [0, 0, 0], heading: 0, act: "hidden", t: 0, dur: 0 });

/** The secondary toy and both clams stay at their own stable indices for the scene. */
function lay(b: Shark): void {
  b.x.toy = b.x.pick = b.x.ok = b.x.near = b.x.swim = b.x.into = 0;
  b.x.clam = -1;
  layOut(b, reefOf(b));
  b.parts[2].pos = at(SPARE);
  set(b.parts[2], b.stage === 3 ? "lies" : "hidden");
  for (const [i, part] of SHELLS.entries()) {
    b.parts[part].pos = at(CLAMS[i]);
    set(b.parts[part], b.stage >= 2 ? "sleep" : "hidden");
  }
}

function lookAt(b: Boss, p: V3): void {
  if (flatDist(b.pos, p) > 0.18) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 9 * STEP);
}

function clearWarning(w: World, b: Shark): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

function patrol(b: Shark, seconds = TIME.patrol): void {
  set(b, "patrol", seconds);
}

function returnToy(w: World, b: Shark): void {
  const i = b.x.toy;
  if (b.parts[i].act !== "lies" && b.parts[i].act !== "back") sendHome(w, b, toyHome(b, i));
}

function startRattle(w: World, b: Shark, x: number, z: number, i: number, onPurpose: boolean): boolean {
  if (!onPurpose && !canRattle(b)) return false;
  if (b.parts[i].act !== "lies" || activeToy(b).act === "back") return false;
  // Random presses unsettle him. Watch the trick until there is a deliberate shot.
  const into = kickToy(w, b, x, z, reefOf(b).cone, onPurpose || !hammers(b), i);
  if (into && !b.x.demo) gotOn(b);
  b.x.teach = 0;
  if (b.x.clam >= 0) set(b.parts[b.x.clam], "sleep");
  b.x.clam = -1;
  clearWarning(w, b);
  set(b, "follow", TIME.follow);
  tell(w, "hear", b.parts[i].pos);
  return true;
}

/** At the entrance the rattle moves from the kick spot, through the hoop, then draws him in. */
function show(w: World, b: Shark): void {
  b.x.demo = 1;
  const [x, , z] = standing(b);
  startRattle(w, b, x, z, 0, true);
}

function warn(w: World, b: Shark): void {
  const p = bossPrey(w).pos;
  const delay = Math.max(1.4, w.tune.bossWarn);
  const sign = warnRing(w, p[0], p[2], SPLASH, delay);
  b.x.m0 = sign.id;
  set(b, "aim", delay);
  tell(w, "warn", p);
}

function clam(w: World, b: Shark): boolean {
  if (b.stage < 2 || b.x.clammed) return false;
  const i = SHELLS[(b.stage + b.x.tries) % SHELLS.length];
  b.x.clam = i;
  b.x.clammed = 1;
  set(b.parts[i], "rattle", 1.4);
  set(b, "listen", 1.4);
  tell(w, "clam", b.parts[i].pos);
  return true;
}

function onNet(w: World, b: Shark): void {
  set(b.parts[1], "full");
  set(activeToy(b), "held");
  set(b, "stuck", b.x.demo ? 1 : TIME.stuck + w.tune.dizzyMore + Math.min(2, b.x.shows));
  tell(w, "stuck", b.parts[1].pos);
}

function free(w: World, b: Shark): void {
  set(b.parts[1], "stands");
  returnToy(w, b);
  set(b, "free", TIME.free);
  tell(w, "free");
}

function hit(w: World, b: Shark): void {
  gotOn(b);
  set(b.parts[1], "stands");
  returnToy(w, b);
  set(b, "hurt", TIME.hurt);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  tell(w, "hurt");
}

function teach(w: World, b: Shark): boolean {
  if (!wantsLesson(w, b) || activeToy(b).act !== "lies") return false;
  beginLesson(b);
  tell(w, "teach", b.parts[0].pos);
  b.x.pick = 0;
  b.x.lesson = 0;
  return true;
}

function swims(w: World, b: Shark): void {
  b.t += STEP;
  const p = activeToy(b);
  const old = p.act;
  stepToy(w, b);
  const speed = SPEED[b.stage - 1];
  const goal = b.parts[1];
  b.x.dark = b.stage === 3 && w.state.phase === "boss" ? Math.min(1, b.x.dark + STEP * 0.7) : 0;

  switch (b.act) {
    case "enter":
      lookAt(b, active(w).pos);
      if (!w.state.brief && b.t >= b.dur) show(w, b);
      break;
    case "patrol": {
      if (b.stage === 3 && p.act === "lies" && !b.x.teach) swim(b, reefOf(b));
      if (b.x.teach) {
        b.x.lesson += STEP;
        const teacher = teacherOf(w), mark = standing(b);
        if (teacher && (flatDist(teacher.pos, mark) < 1.1 || b.x.lesson > 4.5)) startRattle(w, b, mark[0], mark[2], 0, true);
        else if (!teacher) b.x.teach = 0;
        break;
      }
      b.x.orbit += STEP * 0.51;
      const x = LOOP.x + Math.sin(b.x.orbit) * LOOP.rx;
      const z = LOOP.z + Math.cos(b.x.orbit) * LOOP.rz;
      lookAt(b, [x, 0, z]);
      glide(w, b, x, z, speed * 0.55, 0.25, RADIUS);
      if (b.x.demo || b.t < b.dur || waitsForHim(w, b) || teach(w, b)) break;
      if (!clam(w, b)) warn(w, b);
      break;
    }
    case "listen": {
      const clam = b.parts[b.x.clam];
      lookAt(b, clam.pos);
      glide(w, b, clam.pos[0], clam.pos[2], speed * 0.7, 1.1, RADIUS);
      if (b.t < b.dur) break;
      set(clam, "sleep");
      b.x.clam = -1;
      patrol(b, 1.25);
      break;
    }
    case "follow": {
      // Once the rattle is in the bag, approach the opening from the front.
      const through = p.act === "net";
      const from: V3 = through ? [goal.pos[0] - dirX(goal.heading) * FRONT, 0, goal.pos[2] - dirZ(goal.heading) * FRONT] : p.pos;
      lookAt(b, from);
      const pace = b.x.demo ? 9.5 : speed;
      glide(w, b, from[0], from[2], pace, 0.17, RADIUS);
      if (through && flatDist(b.pos, from) < 0.58) {
        b.x.tx0 = b.pos[0];
        b.x.tz0 = b.pos[2];
        set(b, "thread", TIME.thread);
      } else if ((p.act === "rings" && flatDist(b.pos, p.pos) < 1.2) || b.t >= b.dur) {
        tell(w, "sniff", p.pos);
        free(w, b);
      }
      break;
    }
    case "thread": {
      const k = Math.min(1, b.t / b.dur);
      b.pos[0] = b.x.tx0 + (goal.pos[0] + dirX(goal.heading) * BAG - b.x.tx0) * k;
      b.pos[2] = b.x.tz0 + (goal.pos[2] + dirZ(goal.heading) * BAG - b.x.tz0) * k;
      b.heading = goal.heading;
      if (k >= 1) onNet(w, b);
      break;
    }
    case "stuck":
      if (b.t >= b.dur) free(w, b);
      break;
    case "aim": {
      const d = findWarning(w, b.x.m0);
      if (d && d.t < d.dur) {
        lookAt(b, d.pos);
        break;
      }
      if (d) {
        for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "splash");
        tell(w, "splash", d.pos);
      }
      clearWarning(w, b);
      set(b, "splash", 0.55);
      break;
    }
    case "splash":
      if (b.t >= b.dur) patrol(b, TIME.patrol + w.tune.bossRest * 0.25);
      break;
    case "free":
      if (b.t >= b.dur && p.act !== "back") patrol(b);
      break;
    case "hurt":
      if (b.t < b.dur) break;
      if (b.stage < 3) {
        b.stage++;
        b.x.clammed = 0;
        b.x.tries++;
        lay(b);
        patrol(b);
      } else {
        set(b, "dizzy", TIME.dizzy + w.tune.dizzyMore);
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
      break;
    case "dizzy":
      stagger(w, b, 1.55, RADIUS);
      if (b.t >= b.dur) free(w, b);
      break;
    case "carried":
      b.size += (SMALL - b.size) * Math.min(1, STEP * 13);
      break;
    case "jailed":
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      break;
  }
  if (old === "back" && p.act === "lies") tell(w, "ready", p.pos);
}

function choose(w: World, b: Shark): number {
  if (b.parts[2].act !== "lies" || b.stage !== 3 || b.x.teach) return 0;
  const a = active(w).pos;
  const d0 = flatDist(a, standing(b));
  const d2 = flatDist(a, standing(b, 2));
  return d2 + (b.x.pick === 2 ? -0.85 : 0.85) < d0 ? 2 : 0;
}

const marks: Spot[] = [];
const nose = makeSpot(BOSS);

export const rattle: BossRules = {
  intro: 6,
  progress: ["sent", "stuck"],
  create(w, stage) {
    const pos = at(w.spec.bossStart), hero = active(w).pos;
    const b: Shark = {
      id: "rattle", pos, vel: [0, 0, 0], heading: headingOf(hero[0] - pos[0], hero[2] - pos[2]),
      stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: [...makeParts(), thing("toy-2"), thing("clam-1"), thing("clam-2")],
      x: { ...toyX(), ...aidX(), m0: 0, orbit: -0.6, demo: 0, lesson: 0, clammed: 0, clam: -1, tries: 0, dark: 0, seen: -1, side: 1 },
    };
    lay(b);
    return b;
  },
  begin(w) {
    const b = shark(w);
    b.pos = at(w.spec.bossStart);
    b.x.demo = 0;
    lay(b);
    patrol(b, 4.1);
  },
  step(w) {
    const b = shark(w), [x, , z] = b.pos;
    stepAid(w, b);
    swims(w, b);
    b.vel[0] = (b.pos[0] - x) / STEP;
    b.vel[2] = (b.pos[2] - z) / STEP;
    b.solid = b.act === "stuck" || b.act === "dizzy" ? 1 : 0;
    look(w, b, reefOf(b).cone, choose(w, b));
  },
  spots(w) {
    const b = shark(w);
    marks.length = 0;
    if (b.x.demo || LIMP.has(b.act)) return marks;
    if (canRattle(b) && activeToy(b).act !== "back") {
      toySpot(b, marks, b.x.pick);
    } else if (b.act === "stuck") {
      marks.push(Object.assign(nose, { x: b.pos[0], z: b.pos[2], r: RADIUS }));
    }
    return marks;
  },
  bulks(w) {
    const b = shark(w);
    if (b.act === "enter" || LIMP.has(b.act)) return [];
    body.x = b.pos[0];
    body.z = b.pos[2];
    return [body];
  },
  ball(w, x, z, tx, tz) {
    const b = shark(w);
    if (b.x.demo || b.x.seen === w.kick.id || b.act === "enter" || LIMP.has(b.act)) return null;
    if (canRattle(b)) for (const i of TOYS) {
      if (!meets(b, x, z, tx, tz, i)) continue;
      if (!startRattle(w, b, x, z, i, false)) continue;
      b.x.seen = w.kick.id;
      return "hit";
    }
    if (distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > RADIUS + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "stuck") {
      hit(w, b);
      return "hit";
    }
    tell(w, "pat");
    say(w, { type: "ballBlocked", pos: [tx, 0.6, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = shark(w);
    if (b.x.demo) return false;
    if (b.act === "stuck" && hyp(b.pos[0] - x, b.pos[2] - z) <= r + RADIUS) {
      hit(w, b);
      return true;
    }
    if (!canRattle(b)) return false;
    const i = TOYS.find((n) => b.parts[n].act === "lies" && hyp(b.parts[n].pos[0] - x, b.parts[n].pos[2] - z) < r + TOY.r);
    if (i === undefined) return false;
    const a = active(w).pos;
    return startRattle(w, b, a[0], a[2], i, false);
  },
  grab(x, z, reach, w) {
    const b = shark(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => shark(w).pos,
  turn(w, _id, heading) { shark(w).heading = heading; },
  across(w) {
    const b = shark(w);
    return b.x.teach || (b.x.demo && b.act === "enter") ? standing(b) : null;
  },
  carried(w) { set(shark(w), "carried"); },
  thrown(w) { const b = shark(w); b.size = SMALL; set(b, "flying"); },
  plopped(w) { set(shark(w), "dizzy", 2.6 + w.tune.dizzyMore); },
  jailed(w) {
    const b = shark(w), jail = w.ground.door;
    b.pos = [jail.x - jail.nx * 2, 0, jail.z - jail.nz * 2];
    set(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = shark(w);
    if (!canRattle(b) || b.x.teach || activeToy(b).act === "back") return null;
    const i = b.x.pick, toy = b.parts[i];
    if (b.x.ok && b.x.near) return { hint: "rattle", at: toy.pos };
    return { hint: "behind", at: standing(b, i) };
  },
};
