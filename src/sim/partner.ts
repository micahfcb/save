import { STEP } from "../contract.ts";
import { apart } from "./aim.ts";
import { stepSlam } from "./carry.ts";
import { wary } from "./cheek.ts";
import { makeWay } from "./crowd.ts";
import { lesson } from "./crooks/shield.ts";
import { cast, isFree } from "./ground.ts";
import { dirX, dirZ, headingOf, turnTo, hyp } from "./math.ts";
import { beside, jumpAside, lineTo } from "./pals.ts";
import { goTo } from "./steer.ts";
import { TOSS } from "./tuning.ts";
import { active, isAwake, isFit, units, type Body, type World } from "./world.ts";

/** The hero who is not played: flies along, waits beside the door while somebody is carried, and slams. */

/**
 * First the side that a spinning hero passes after the door. So the sure throw lights up first, and waiting for the
 * partner is a choice. Far enough from the door that the two throws feel different: aside, ahead.
 */
const SPOTS: [number, number][] = [[-6.8, 3.4], [-5, 7.5], [6.8, 3.4], [5, 7.5]];

/** Nobody throws to a partner who stands closer than this (see aim.ts). */
const NEAR = 4;

const sees = (w: World, x: number, z: number, tx: number, tz: number, r: number) => {
  const l = hyp(tx - x, tz - z) || 1;
  return cast(w.ground, x, z, (tx - x) / l, (tz - z) / l, l, r, "toss") >= l - 1e-6;
};

function chooseSpot(w: World): void {
  const a = active(w);
  const d = w.ground.door;
  let best = -1;
  const look = (x: number, z: number, bonus: number) => {
    const l = hyp(x - a.pos[0], z - a.pos[2]) || 1;
    if (l < NEAR + 1 || !isFree(w.ground, x, z, 0.6)) return;
    // He stops a little beside the spot, so the lines to both sides of it must be free too.
    const ox = ((z - a.pos[2]) / l) * 0.45;
    const oz = (-(x - a.pos[0]) / l) * 0.45;
    if (!sees(w, a.pos[0], a.pos[2], x + ox, z + oz, TOSS.r) || !sees(w, a.pos[0], a.pos[2], x - ox, z - oz, TOSS.r)) return;
    const value = Math.min(0.7, apart(a.pos[0], a.pos[2], x, z, d.x, d.z)) + bonus;
    if (value <= best) return;
    best = value;
    w.wait.x = x;
    w.wait.z = z;
  };
  SPOTS.forEach(([side, ahead], i) => look(d.x - d.nz * side + d.nx * ahead, d.z + d.nx * side + d.nz * ahead, i < 2 ? 1.5 : 1));
  if (best < 0) {
    // A house is in between: he comes round it, to where the thrower sees him.
    for (let i = 0; i < 12; i++) {
      const h = (i * Math.PI) / 6;
      const x = a.pos[0] + dirX(h) * 6.5;
      const z = a.pos[2] + dirZ(h) * 6.5;
      look(x, z, 1 - hyp(x - d.x, z - d.z) / 60);
    }
  }
  w.wait.chosen = true;
}

/** World 6. Behind a crook who holds his lid to the played hero, or on the other side of the goal. True when there is such a place, in `mind.gx`, `gz`. */
const BACK = { near: 9, behind: 5, /** In the lesson with the first lid he is there early, and near enough for a bomb. */ early: 18, close: 4 };
const facing = { x: 0, z: 0 };
function opposite(w: World, u: Body, a: Body): boolean {
  const s = w.state;
  if ((s.phase === "boss" || s.phase === "bossIntro") && w.boss?.across && s.boss) {
    const p = w.boss.across(w, u);
    if (!p) return false;
    u.mind.gx = p[0];
    u.mind.gz = p[2];
    facing.x = s.boss.pos[0];
    facing.z = s.boss.pos[2];
    return true;
  }
  if (s.phase !== "wave" || !w.spec.across) return false;
  const first = lesson(w);
  let best = first ? BACK.early : BACK.near;
  let lid: Body | undefined;
  for (const c of units(w)) {
    const d = hyp(c.pos[0] - a.pos[0], c.pos[2] - a.pos[2]);
    if (c.kind !== "shield" || !isAwake(c) || d >= best) continue;
    best = d;
    lid = c;
  }
  if (!lid) return false;
  const h = headingOf(lid.pos[0] - a.pos[0], lid.pos[2] - a.pos[2]);
  const behind = first ? BACK.close : BACK.behind;
  // Straight behind him, or a little beside that when something stands there.
  for (const turn of [0, 0.5, -0.5, 0.9, -0.9]) {
    const x = lid.pos[0] + dirX(h + turn) * behind;
    const z = lid.pos[2] + dirZ(h + turn) * behind;
    if (!isFree(w.ground, x, z, 0.6)) continue;
    u.mind.gx = x;
    u.mind.gz = z;
    facing.x = lid.pos[0];
    facing.z = lid.pos[2];
    return true;
  }
  return false;
}

export function stepPartner(w: World, u: Body): void {
  if (u.act === "catchAndSlam") {
    stepSlam(w, u);
    return;
  }
  if (!isFit(u) || u.act === "squashed" || u.act === "bounce" || u.id === w.state.active) return;
  if (w.state.phase === "release") {
    makeWay(w, u);
    u.act = u.mind.wx || u.mind.wz ? "move" : "idle";
    return;
  }
  if ((u.act === "cheer" || u.act === "swapIn") && u.t < u.dur) return;
  const a = active(w);
  const m = u.mind;
  // Somebody is flying to him: he stands and stretches out his arms.
  if (w.flights.some((f) => f.route === "partner" && f.id === m.mark)) {
    m.wx = 0;
    m.wz = 0;
    u.act = "idle";
    return;
  }
  if (jumpAside(w, u, wary(w, u) ? 1 : w.tune.partnerDodge, 7)) return;
  if (a.carries !== undefined) {
    // The thrower may have moved on behind a house.
    const near = hyp(w.wait.x - a.pos[0], w.wait.z - a.pos[2]) < NEAR;
    if (!w.wait.chosen || near || !sees(w, a.pos[0], a.pos[2], w.wait.x, w.wait.z, TOSS.r)) chooseSpot(w);
    if (goTo(w, u, w.wait.x, w.wait.z, 9.5, 0.35)) u.heading = turnTo(u.heading, headingOf(a.pos[0] - u.pos[0], a.pos[2] - u.pos[2]), 8 * STEP);
  } else if ((w.spec.across || w.boss?.across) && opposite(w, u, a)) {
    if (goTo(w, u, m.gx, m.gz, 9.5, 0.5)) u.heading = turnTo(u.heading, headingOf(facing.x - u.pos[0], facing.z - u.pos[2]), 8 * STEP);
  } else {
    // Beside the hero, on the side where he already is.
    // While a boss is open: as the hero looks to him, so that the line stays free. Otherwise as the camera looks.
    const to = w.state.phase === "boss" ? lineTo(w, a, true) : null;
    const c = to ? headingOf(to[0] - a.pos[0], to[1] - a.pos[2]) : w.camera;
    const side = (u.pos[0] - a.pos[0]) * Math.cos(c) + (u.pos[2] - a.pos[2]) * Math.sin(c) >= 0 ? 1 : -1;
    m.gx = a.pos[0] + Math.cos(c) * side * 2 + dirX(c) * (to ? -0.3 : 0.4);
    m.gz = a.pos[2] + Math.sin(c) * side * 2 + dirZ(c) * (to ? -0.3 : 0.4);
    beside(w, u);
    if (goTo(w, u, m.gx, m.gz, 8, 0.8)) u.heading = turnTo(u.heading, a.heading, 5 * STEP);
  }
  u.act = m.wx || m.wz ? "move" : "idle";
}
