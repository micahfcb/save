import { STEP, type V3 } from "../contract.ts";
import { wary } from "./cheek.ts";
import { lesson } from "./crooks/shield.ts";
import { makeDizzy } from "./crooks/state.ts";
import { makeWay } from "./crowd.ts";
import { out, wayOut } from "./danger.ts";
import { isFree } from "./ground.ts";
import { dirX, dirZ, headingOf, hyp } from "./math.ts";
import { goTo, steer } from "./steer.ts";
import { PAL_SPEED } from "./tuning.ts";
import { active, flatDist, isAwake, setAct, units, type Body, type World } from "./world.ts";

/** The helpers crowd around a crook and slow him down, or fly beside the played hero. They never catch anybody. The other pals: crowd.ts. */

/** So many pals can hold on to one crook, one more in a large team, and this much slower he gets for each. */
const PER_CROOK = 2;
const SLOWER = 0.16;
/** The crowd is not at stake, so most of them jump aside. One flat pal now and then is funny, twenty are a mess. */
const CROWD_DODGE = 0.8;
/** The rest keeps to both sides of the hero, so nobody stands between him and the camera. */
function slot(w: World, u: Body, index: number): void {
  const a = active(w);
  const side = index % 2 ? 1 : -1;
  const col = Math.floor(index / 2) % 4;
  const row = Math.floor(index / 8);
  const c = w.camera;
  const right = side * (2.6 + col * 1.3);
  const ahead = -0.6 - row * 1.3 + (col % 2) * 0.7;
  u.mind.gx = a.pos[0] + Math.cos(c) * right + dirX(c) * ahead;
  u.mind.gz = a.pos[2] + Math.sin(c) * right + dirZ(c) * ahead;
}

/**
 * A large team is strong: three helpers who hold on to a crook pull him down after a moment. Then he lies there dizzy,
 * and somebody still has to throw. The more pals in the team, cheerers too, the sooner the next one falls. A small team cannot do it.
 */
const PILE = { hands: 3, crowd: 10, near: 14, pull: 0.8, later: 0.4, strong: 2, work: 24, soonest: 0.5 };
function pileUp(w: World, pals: number): void {
  const p = w.pile;
  if (p.gap > 0) p.gap -= STEP;
  if (pals < PILE.crowd || p.gap > 0) return;
  const a = active(w);
  let c = w.byId.get(p.crook);
  if (!c || !isAwake(c) || holders(w, c) < PILE.hands) {
    c = units(w).find((u) => isAwake(u) && u.act !== "windup" && u.act !== "lunge" && flatDist(u.pos, a.pos) < PILE.near && holders(w, u) >= PILE.hands);
    p.crook = c?.id ?? 0;
    p.t = 0;
    if (!c) return;
  }
  p.t += STEP;
  if (p.t < PILE.pull * (w.state.setup.round > 1 ? PILE.later : 1) * (c.kind === "grabber" ? PILE.strong : 1)) return;
  p.crook = 0;
  p.gap = Math.max(PILE.soonest, PILE.work / pals);
  makeDizzy(w, c);
}

const crowd = new Map<number, number>();

/**
 * In the lesson with the first lid all watch from a ring round him: never near him, never on a line from the hero or his partner to him,
 * and never between him or the hero and the camera. So the player sees his free back when the switch comes.
 */
const WATCH = { near: 5.8, soon: 1.2, rings: [6.8, 8.2, 9.8], turns: 24, line: 1.9, hero: 2.6, view: 2.2, apart: 1.5, cross: 12, speed: PAL_SPEED * 1.5, every: 4.5 };
/** How far a place is from the way between two others. */
function offLine(x: number, z: number, a: V3, b: V3): number {
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1)));
  return hyp(x - a[0] - dx * k, z - a[2] - dz * k);
}
/** Whether the way from a pal to a place leads across the way between two others. */
function crosses(u: Body, x: number, z: number, a: V3, b: V3): boolean {
  const over = (px: number, pz: number, qx: number, qz: number, rx: number, rz: number) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px) > 0;
  const [ux, , uz] = u.pos;
  return over(ux, uz, x, z, a[0], a[2]) !== over(ux, uz, x, z, b[0], b[2]) && over(a[0], a[2], b[0], b[2], ux, uz) !== over(a[0], a[2], b[0], b[2], x, z);
}
/** `slack`: a place that was good stays good a little longer, so nobody runs to and fro. */
function goodSeat(w: World, u: Body, c: Body, x: number, z: number, slack: number): boolean {
  if (hyp(x - c.pos[0], z - c.pos[2]) < WATCH.near - slack || !isFree(w.ground, x, z, 0.5)) return false;
  for (const id of [w.state.active, w.state.partner]) {
    const h = id === null ? undefined : w.byId.get(id);
    if (h && (offLine(x, z, h.pos, c.pos) < WATCH.line - slack || hyp(x - h.pos[0], z - h.pos[2]) < WATCH.hero - slack)) return false;
  }
  for (const o of [c, active(w)]) {
    const { front, side } = lookAt(w, o.pos, x, z);
    if (front > 0 && Math.abs(side) < WATCH.view - slack) return false;
  }
  for (const o of units(w)) if (o !== u && o.role === "helper" && o.id !== w.state.active && o.id !== w.state.partner && hyp(o.mind.gx - x, o.mind.gz - z) < WATCH.apart - slack) return false;
  return true;
}
function watch(w: World, u: Body, c: Body): void {
  const m = u.mind;
  const a = active(w);
  const p = w.state.partner === null ? undefined : w.byId.get(w.state.partner);
  if (!goodSeat(w, u, c, m.gx, m.gz, 0.4) || flatDist(c.pos, u.pos) > 13) {
    let best = Infinity;
    for (const r of WATCH.rings) {
      for (let k = 0; k < WATCH.turns; k++) {
        const h = (k / WATCH.turns) * Math.PI * 2;
        const x = c.pos[0] + dirX(h) * r;
        const z = c.pos[2] + dirZ(h) * r;
        const v = hyp(x - u.pos[0], z - u.pos[2]) + (crosses(u, x, z, a.pos, c.pos) || (p && crosses(u, x, z, p.pos, c.pos)) ? WATCH.cross : 0);
        if (v >= best || !goodSeat(w, u, c, x, z, 0)) continue;
        best = v;
        m.gx = x;
        m.gz = z;
      }
    }
  }
  const x = u.pos[0] - c.pos[0];
  const z = u.pos[2] - c.pos[2];
  const d = hyp(x, z) || 1;
  const gx = m.gx - u.pos[0];
  const gz = m.gz - u.pos[2];
  // Round him, not past him: where the way leads too near, only the part of it along the ring counts, and whoever is too near goes out as well.
  const inward = Math.max(0, -(gx * x + gz * z) / d);
  const l = hyp(gx, gz);
  if (l > 0.4 && d < WATCH.near + WATCH.soon && offLine(c.pos[0], c.pos[2], u.pos, [m.gx, 0, m.gz]) < WATCH.near - 0.4) {
    const push = Math.max(0, Math.min(2, (WATCH.near - d) * 2));
    steer(w, u, (gx + (x / d) * inward) / l + (x / d) * push, (gz + (z / d) * inward) / l + (z / d) * push, WATCH.speed);
  } else if (goTo(w, u, m.gx, m.gz, WATCH.speed, 0.4)) {
    u.heading = headingOf(-x, -z);
    if ((w.state.time + u.id * 0.9) % WATCH.every < 0.15) return setAct(u, "cheer", 0.9);
  }
  u.act = m.wx || m.wz ? "move" : "idle";
}

export function stepPals(w: World): void {
  const a = active(w);
  crowd.clear();
  let index = 0;
  // In the lesson of world 6 they only watch, and leave the crook free to be seen until he is dizzy.
  const learn = lesson(w);
  const fight = w.state.phase === "wave" && !learn;
  const alone = learn ? units(w).find((u) => u.kind === "shield" && isAwake(u)) : undefined;
  let pals = 0;
  for (const u of units(w)) if (u.kind === "pal") pals++;
  const hold = PER_CROOK + (pals >= PILE.crowd ? 1 : 0);
  for (const u of units(w)) {
    if (u.role !== "helper" || u.id === a.id || u.id === w.state.partner || u.act === "turned" || u.act === "squashed" || u.act === "catchAndSlam" || w.hauls.some((h) => h.pal === u.id)) continue;
    const mine = index++;
    const m = u.mind;
    if (w.state.phase === "release") {
      makeWay(w, u);
      if (u.act !== "cheer" || u.t >= u.dur) u.act = m.wx || m.wz ? "move" : "idle";
      continue;
    }
    if (jumpAside(w, u, !m.team ? CROWD_DODGE : wary(w, u) ? 1 : w.attack.bold ? 0 : w.tune.palDodge, 5)) continue;
    if (alone && !(u.act === "cheer" && u.t < u.dur && flatDist(u.pos, alone.pos) > WATCH.near)) {
      watch(w, u, alone);
      continue;
    }
    if (u.act === "cheer" && u.t < u.dur) continue;
    if (makeRoom(w, u, a)) continue;
    m.think -= STEP;
    if (m.think > 0) continue;
    m.think = 0.12;
    let goal: Body | undefined;
    if (fight) {
      let best = 11;
      for (const c of units(w)) {
        if (!isAwake(c) || (crowd.get(c.id) ?? 0) >= hold) continue;
        const d = flatDist(c.pos, a.pos) + flatDist(c.pos, u.pos) * 0.5;
        if (d < best) {
          best = d;
          goal = c;
        }
      }
    }
    if (goal) {
      const n = crowd.get(goal.id) ?? 0;
      crowd.set(goal.id, n + 1);
      // From behind and beside him, so the hero sees his mark.
      const h = headingOf(goal.pos[0] - a.pos[0], goal.pos[2] - a.pos[2]) + (u.id % 2 ? 0.9 : -0.9);
      m.gx = goal.pos[0] + dirX(h) * 1.1;
      m.gz = goal.pos[2] + dirZ(h) * 1.1;
      apartFrom(w, u, a);
      if (goTo(w, u, m.gx, m.gz, PAL_SPEED, 0.4)) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    } else {
      slot(w, u, mine);
      beside(w, u);
      if (goTo(w, u, m.gx, m.gz, PAL_SPEED + 1, 0.7)) u.heading = a.heading;
    }
    u.act = m.wx || m.wz ? "move" : "idle";
  }
  if (fight) pileUp(w, pals);
}

/** Moves the goal of a pal away from the played hero, and out of the picture between him and the camera. */
function apartFrom(w: World, u: Body, a: Body): void {
  const m = u.mind;
  const cos = Math.cos(w.camera);
  const sin = Math.sin(w.camera);
  let x = m.gx - a.pos[0];
  let z = m.gz - a.pos[2];
  const d = hyp(x, z) || 1;
  if (d < ROOM.goal) {
    x *= ROOM.goal / d;
    z *= ROOM.goal / d;
  }
  const back = z * cos - x * sin;
  const side = x * cos + z * sin;
  if (back > 0 && back < ROOM.back && Math.abs(side) < ROOM.view + 0.3) {
    const more = (side >= 0 ? 1 : -1) * (ROOM.view + 0.3) - side;
    x += cos * more;
    z += sin * more;
  }
  m.gx = a.pos[0] + x;
  m.gz = a.pos[2] + z;
}

/** What a boss has to show (see `show` in bosses/boss.ts): so far before it and behind it, as the camera looks, and so far to each side. */
const SHOWN = { front: 4, back: 1.2, side: 1.4 };
/** How far before such a place somebody is, and how far to its side. */
const seen = { front: 0, side: 0 };
function lookAt(w: World, p: V3, x: number, z: number): typeof seen {
  const cos = Math.cos(w.camera);
  const sin = Math.sin(w.camera);
  seen.front = (z - p[2]) * cos - (x - p[0]) * sin;
  seen.side = (x - p[0]) * cos + (z - p[2]) * sin;
  return seen;
}
const shows = (w: World) => (w.state.phase === "boss" || w.state.phase === "bossIntro" ? w.boss?.show?.(w) : undefined) ?? [];
/** To which side somebody has to leave who covers such a place, or 0. */
function covering(w: World, u: Body): number {
  for (const p of shows(w)) {
    const { front, side } = lookAt(w, p, u.pos[0], u.pos[2]);
    if (front < SHOWN.front && front > -SHOWN.back && Math.abs(side) < SHOWN.side) return side >= 0 ? 1 : -1;
  }
  return 0;
}
/** Keeps the goal of `u` out of there, and on his own side: whoever wants to pass waits beside it. A little farther out, so nobody walks to and fro at the edge. */
export function beside(w: World, u: Body): void {
  const m = u.mind;
  for (const p of shows(w)) {
    const { front, side } = lookAt(w, p, u.pos[0], u.pos[2]);
    const own = side >= 0 ? 1 : -1;
    const here = front < SHOWN.front && front > -SHOWN.back;
    const g = lookAt(w, p, m.gx, m.gz);
    if (!here && (g.front >= SHOWN.front || g.front <= -SHOWN.back)) continue;
    const more = own * (SHOWN.side + 0.4) - g.side;
    if (more * own <= 0) continue;
    m.gx += Math.cos(w.camera) * more;
    m.gz += Math.sin(w.camera) * more;
  }
}

/** Nobody stands in the picture: not close to the played hero, not on his line to the target, not beside one who winds up. */
const ROOM = { hero: 2, goal: 2.4, line: 1.1, boss: 1.7, windup: 2.4, /** Behind him, as the camera looks: so far, and so much to each side. */ back: 5, view: 1.3 };
/** What the hero shoots at, or wants to: the marked one, or the place of a boss, such as a nose. `open`: only while it counts. */
const goalOf: [number, number] = [0, 0];
export function lineTo(w: World, a: Body, open = false): [number, number] | null {
  const id = w.state.target;
  const c = id !== null && id > 0 ? w.byId.get(id) : undefined;
  if (c) {
    goalOf[0] = c.pos[0];
    goalOf[1] = c.pos[2];
    return goalOf;
  }
  if (w.state.phase !== "boss" || !w.boss) return null;
  let best = Infinity;
  for (const s of w.boss.spots(w)) {
    const d = hyp(s.x - a.pos[0], s.z - a.pos[2]);
    const v = s.id === id ? 0 : d + (s.sure ? 0 : 8);
    if (d >= 14 || v >= best || (open && !s.sure)) continue;
    best = v;
    goalOf[0] = s.x;
    goalOf[1] = s.z;
  }
  return best < Infinity ? goalOf : null;
}
export function makeRoom(w: World, u: Body, a: Body): boolean {
  const x = u.pos[0] - a.pos[0];
  const z = u.pos[2] - a.pos[2];
  let ax = 0;
  let az = 0;
  const d = hyp(x, z) || 1;
  const c = lineTo(w, a);
  if (c) {
    const lx = c[0] - a.pos[0];
    const lz = c[1] - a.pos[2];
    const l = hyp(lx, lz) || 1;
    const along = (x * lx + z * lz) / l;
    const side = (x * -lz + z * lx) / l;
    if (along > 0 && along < l - 0.6 && Math.abs(side) < (w.state.phase === "boss" ? ROOM.boss : ROOM.line)) {
      const s = side >= 0 ? 1 : -1;
      ax = (-lz / l) * s;
      az = (lx / l) * s;
    }
  }
  const by = covering(w, u);
  if (by) {
    ax = Math.cos(w.camera) * by;
    az = Math.sin(w.camera) * by;
  }
  if (!ax && !az && d < ROOM.hero) {
    ax = x / d;
    az = z / d;
  }
  // In a wave, between the camera and him: out to the side, and rather to the one where this pal wants to go.
  const cos = Math.cos(w.camera);
  const sin = Math.sin(w.camera);
  const back = z * cos - x * sin;
  const side = x * cos + z * sin;
  if (w.state.phase === "wave" && back > 0 && back < ROOM.back && Math.abs(side) < ROOM.view) {
    const to = (u.mind.gx - a.pos[0]) * cos + (u.mind.gz - a.pos[2]) * sin;
    const s = (Math.abs(to) > ROOM.view ? to : side) >= 0 ? 1 : -1;
    // Never past the hero himself: whoever is near goes back and out.
    const out = d < ROOM.hero ? 0.7 : 0;
    ax = cos * s - sin * out;
    az = sin * s + cos * out;
  }
  if (!ax && !az) {
    for (const c of units(w)) {
      if (c.act !== "windup") continue;
      const l = flatDist(c.pos, u.pos) || 1;
      if (l > ROOM.windup) continue;
      ax = (u.pos[0] - c.pos[0]) / l;
      az = (u.pos[2] - c.pos[2]) / l;
      break;
    }
  }
  if (!ax && !az) return false;
  steer(w, u, ax, az, PAL_SPEED * 1.4);
  u.act = "move";
  return true;
}

function holders(w: World, c: Body): number {
  let n = 0;
  for (const u of units(w)) {
    if (u.kind === "pal" && u.act !== "turned" && u.act !== "squashed" && u.id !== w.state.active && flatDist(u.pos, c.pos) < 1.7) n++;
  }
  return n;
}
/** How much slower a crook runs because of the pals who hold on to him. */
export const heldBack = (w: World, c: Body) => 1 - SLOWER * Math.min(PER_CROOK, holders(w, c));

/** Leaves a danger zone, if this unit decides to. It decides once for each danger. */
export function jumpAside(w: World, u: Body, chance: number, speed: number): boolean {
  if (w.state.warnings.length === 0 || !wayOut(w.state.warnings, u.pos[0], u.pos[2])) return false;
  const m = u.mind;
  if (m.seen !== out.id) {
    m.seen = out.id;
    m.dodge = w.rnd() < chance;
  }
  if (!m.dodge) return false;
  if (!isFree(w.ground, u.pos[0] + out.x, u.pos[2] + out.z, 0.4)) {
    out.x = -out.x;
    out.z = -out.z;
  }
  steer(w, u, out.x, out.z, speed);
  u.act = "move";
  return true;
}
