import { STEP, type V3 } from "../contract.ts";
import { fitOnes, patience } from "./cheek.ts";
import { covers } from "./danger.ts";
import { cast, isFree } from "./ground.ts";
import { dirX, dirZ, headingOf, wrap, hyp } from "./math.ts";
import { goTo, steer } from "./steer.ts";
import { ATTACK } from "./tuning.ts";
import { many } from "./powers/index.ts";
import { active, flatDist, isFit, partnerOf, units, type Body, type World } from "./world.ts";

/**
 * Whose turn it is to attack. Grabbers, and heroes who play for the bad guys, share one queue, so that a beginner meets
 * one danger after the other: from different sides, from outside 5 m, always in view.
 * The one whose turn it is comes closer. All others wait farther out.
 */

/** A turned hero who creeps, winds up, or jumps: mind.b (see turned.ts). */
export const CREEP = 0;
export const WINDUP = 1;
export const JUMP = 2;
const attacks = (u: Body) => u.act === "windup" || u.act === "lunge" || (u.act === "turned" && u.mind.b !== CREEP);
const waits = (w: World, u: Body) => (u.kind === "grabber" && u.act === "hunt") || (w.cheeky < 0.5 && u.act === "turned" && u.mind.b === CREEP && u.mind.a <= 0 && !alone(w));
/** Two or fewer are left before a boss: then he is danger enough, and the masked ones only keep near. So they can be freed. */
const alone = (w: World) => w.state.phase === "boss" && w.state.setup.round === 1 && fitOnes(w) < 3;

/** So many may attack at once in the rounds 2 and 3 while 0, 1, 2 and so on of the five are left. Only new attacks wait: whoever has begun goes on. */
const CROWD = [[1, 1, 1, 9, 9, 9], [1, 1, 1, 1, 2, 9]];
/** So many may attack at once now. In round 1 it is one, and two late in the last wave. */
function most(w: World): number {
  const s = w.state;
  const more = Math.floor(w.cheeky * 2) + Math.min(7, Math.floor(w.cheek.long / LONG));
  if (s.setup.round > 1) return Math.min(w.tune.attackers, CROWD[s.setup.round - 2][fitOnes(w)] ?? 9) + more;
  return (s.phase === "wave" && s.wave >= 3 && s.phaseT > ATTACK.late && w.tune.ease < 0.25 ? 2 : 1) + more;
}

/** After so many seconds of full cheek one more of them attacks at the same time. */
const LONG = 20;

export function stepQueue(w: World): void {
  const q = w.attack;
  let running = 0;
  let masks = 0;
  let fit = 0;
  for (const u of units(w)) {
    if (attacks(u)) running++;
    if (u.act === "turned") masks++;
    else if (u.mind.team) fit++;
  }
  // They are more than the heroes now.
  q.bold = masks > fit;
  // For the first attack of the game: does the hero stay before a wall, so that nobody can come from ahead?
  if (q.first) q.wall = openAhead(w, active(w)) ? 0 : q.wall + STEP;
  // Nobody comes while the boss announces something. In round 3 they do.
  const busy = w.state.phase === "boss" && w.state.setup.round < 3 && w.state.warnings.length > running;
  if (running < q.running || busy) q.gap = Math.max(q.gap, w.tune.attackGap * patience(w) * (1 - 0.8 * w.cheeky));
  q.running = running;
  if (q.gap > 0) q.gap -= STEP;
  const now = w.byId.get(q.next);
  q.left -= STEP;
  const prey = w.byId.get(q.prey);
  // Only before a hero who stays where he is. Whoever moves changes the way by himself, and is never attacked from close by.
  const a = active(w);
  q.slow = hyp(a.vel[0], a.vel[2]) < 0.5 && running === 0 && q.gap <= 0 && !busy && units(w).some((u) => waits(w, u)) ? q.slow + STEP : 0;
  if (now && waits(w, now) && q.left > 0 && !busy && prey && isFit(prey) && prey.mind.safe <= 0) return;
  q.next = 0;
  if (running >= most(w) || q.gap > 0 || busy) return;
  const p = choosePrey(w);
  if (!p) return;
  let best = Infinity;
  for (const u of units(w)) {
    if (!waits(w, u) || u.id === (now?.id ?? 0)) continue;
    // Somebody near, and not from where the last one came.
    const v = flatDist(u.pos, p.pos) + (sideOf(w, u, p) === q.side ? 5 : 0) + (u.act === "turned" ? 2 : 0);
    if (v < best) {
      best = v;
      q.next = u.id;
    }
  }
  if (!q.next && now && waits(w, now)) q.next = now.id;
  q.prey = p.id;
  // Cheeky ones do not wait for the one who has the longest way.
  q.left = w.cheeky === 1 ? 1 : 5;
}

/** 1 right, -1 left, seen by the camera. */
const sideOf = (w: World, u: Body, p: Body) => ((u.pos[0] - p.pos[0]) * Math.cos(w.camera) + (u.pos[2] - p.pos[2]) * Math.sin(w.camera) >= 0 ? 1 : -1);

/** The played hero and the partner in turn, and seldom one of the pals. Never somebody who is in danger already. */
function choosePrey(w: World): Body | undefined {
  const a = active(w);
  const p = partnerOf(w);
  const ok = (u: Body | undefined): u is Body =>
    !!u && isFit(u) && u.mind.safe <= 0 && u.act !== "squashed" && u.act !== "catchAndSlam" && !w.state.warnings.some((d) => covers(d, u.pos[0], u.pos[2], 1.5));
  // At a boss the others leave a hero alone who was hit just now.
  const mercy = w.state.phase === "boss" && a.mind.spared > 0;
  const pals = units(w).filter((u) => u.mind.team && (u.kind === "pal" || many(w)) && u !== a && u !== p && ok(u));
  if (pals.length && w.rnd() < ATTACK.pals) return w.rnd.pick(pals);
  const list = mercy ? [p] : w.attack.last === a.id ? [p, a] : [a, p];
  return list.find(ok);
}

/** True when this one shall begin now. Then his prey is `w.attack.prey`. Until then he walks to the place that `post` gives. */
export function mayStrike(w: World, u: Body): boolean {
  const q = w.attack;
  if (q.next !== u.id) return false;
  const p = w.byId.get(q.prey)!;
  const d = flatDist(p.pos, u.pos);
  // He tries in vain, because something stands in his way: from close by then. The warning is as long as ever.
  if (d < (q.slow > SLOW ? 1.8 : ATTACK.near) || d > ATTACK.far || !inView(w, u)) return false;
  if (q.first) {
    // The first one of all: in the open, before the camera.
    if (Math.abs(wrap(headingOf(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) - w.camera)) > 0.6 && q.wall < PATIENCE) return false;
    if (cast(w.ground, u.pos[0], u.pos[2], (p.pos[0] - u.pos[0]) / d, (p.pos[2] - u.pos[2]) / d, d, 1, "walk") < d) return false;
  }
  q.side = sideOf(w, u, p);
  q.last = p.id;
  q.next = 0;
  q.slow = 0;
  return true;
}
export const warnTime = (w: World) => (w.attack.first ? ATTACK.firstWarn : w.tune.grabberWarn);

export const spot = { x: 0, z: 0 };
/** Where to stand until then, written to `spot`: before the camera, the next one at striking distance, the others farther out and spread. */
export function post(w: World, u: Body): void {
  const q = w.attack;
  const mine = q.next === u.id;
  const p = (mine && w.byId.get(q.prey)) || active(w);
  const c = w.camera;
  const first = q.first && mine;
  // Cheeky ones come from the side on which the hero does not look.
  const side = w.cheeky < 0.5 ? -q.side : wrap(p.heading - c) > 0 ? -1 : 1;
  const off = first ? 0 : mine ? side * (0.38 + 0.85 * w.cheeky) : ((u.id % 5) - 2) * 0.3;
  const far = mine ? (ATTACK.near + ATTACK.far) / 2 : ATTACK.wait + (u.id % 3);
  if (stands(w, p, c + off, far, mine)) return;
  // The hero stands before the jail or a house: from the side then, so that standing there is no shelter.
  for (const turn of ASIDE) {
    for (const s of [side, -side]) if (stands(w, p, c + s * turn, mine ? SIDE : far, mine)) return;
  }
  spot.x = p.pos[0] + dirX(c + off) * far;
  spot.z = p.pos[2] + dirZ(c + off) * far;
}
const ASIDE = [0.4, 0.7, 1, 1.25, 1.5, 1.7, 1.9];
/** Near enough to be in the picture beside the hero, and still outside `near`. */
const SIDE = 5.3;
/** Can he stand there? Whoever attacks next must also be seen, and nothing may be between him and his prey. */
function stands(w: World, p: Body, h: number, far: number, mine: boolean): boolean {
  spot.x = p.pos[0] + dirX(h) * far;
  spot.z = p.pos[2] + dirZ(h) * far;
  if (!isFree(w.ground, spot.x, spot.z, 0.5)) return false;
  if (!mine) return true;
  place.pos[0] = spot.x;
  place.pos[2] = spot.z;
  return inView(w, place) && cast(w.ground, spot.x, spot.z, -dirX(h), -dirZ(h), far, 0.5, "walk") >= far - 0.6;
}
const PATIENCE = 4;
const SLOW = 8;
const place: { pos: V3 } = { pos: [0, 0, 0] };
/** Is the ground before the prey open, as the camera looks? */
const openAhead = (w: World, p: Body) => cast(w.ground, p.pos[0], p.pos[2], dirX(w.camera), dirZ(w.camera), ATTACK.near, 0.5, "walk") >= ATTACK.near;

/** To that place, and round the played hero when he is in the way. He is never pushed, so nobody can walk through him. */
export function goToPost(w: World, u: Body, speed: number, near: number): void {
  const a = active(w);
  post(w, u);
  const x = a.pos[0] - u.pos[0];
  const z = a.pos[2] - u.pos[2];
  const d = hyp(x, z) || 1;
  const gx = spot.x - u.pos[0];
  const gz = spot.z - u.pos[2];
  if (d > AROUND || (x * gx + z * gz) / d < 0.3 * hyp(gx, gz)) {
    goTo(w, u, spot.x, spot.z, speed, near);
    return;
  }
  // Along the circle round him, on the shorter side, or on the other one when something stands there.
  let side = -z * gx + x * gz >= 0 ? 1 : -1;
  if (cast(w.ground, u.pos[0], u.pos[2], (-z / d) * side, (x / d) * side, 1.2, 0.5, "walk") < 1.1) side = -side;
  const out = d < 1.4 ? 0.8 : 0.1;
  steer(w, u, (-z / d) * side - (x / d) * out, (x / d) * side - (z / d) * out, speed);
}
const AROUND = 2.2;

/** Nobody attacks from outside the picture. The camera is about 10 m behind the played hero. */
export function inView(w: World, u: { pos: V3 }): boolean {
  const a = active(w);
  const x = u.pos[0] - a.pos[0] + dirX(w.camera) * 10;
  const z = u.pos[2] - a.pos[2] + dirZ(w.camera) * 10;
  return hyp(x, z) > 4 && Math.abs(wrap(headingOf(x, z) - w.camera)) < 0.55;
}

/**
 * Whom a boss goes for: the played hero, or the partner for some time after the hero was hit. When the partner is in danger too,
 * he goes for another one of the five who is not: two attacks in a row do not turn a friend whom nobody can help in that time.
 */
export function bossPrey(w: World): Body {
  const a = active(w);
  if (a.mind.spared <= 0) return a;
  const p = partnerOf(w);
  if (p && isFit(p) && !p.cracked) return p;
  return units(w).find((u) => u !== a && isFit(u) && !u.cracked) ?? (p && isFit(p) ? p : a);
}
