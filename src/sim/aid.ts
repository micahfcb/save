import { STEP, type Boss } from "../contract.ts";
import { active, flatDist, isFit, partnerOf, type Body, type World } from "./world.ts";
import { canKick, kick } from "./ball.ts";
import { cast, pushOut } from "./ground.ts";
import { headingOf, hyp } from "./math.ts";
import { BALL } from "./tuning.ts";

/**
 * Help for a child who is stuck at a boss: after some time in vain the partner shows the trick once, and then again, sooner each time. It opens the door,
 * and the child still has to go through it. Not for whoever hammers the buttons, and not while no finger is on the glass. Switched off with `tune.aid` 0.
 *
 * A boss who gives it has in `x`: vain (seconds without getting on in this stage), mash (how much the buttons are hammered), shows (lessons so far),
 * due (the value of `vain` for the next one), teach (1 during a lesson).
 */
const HAMMERS = 5.5;
const CALMER = 15;
export const AID = { first: 40, soon: 20, next: [22, 16, 12], away: 2, back: 18 };
export const aidX = () => ({ vain: 0, mash: 0, shows: 0, due: AID.first, teach: 0 });

/** In each step of the fight. */
export function stepAid(w: World, b: Boss): void {
  if (w.state.phase !== "boss") return;
  b.x.mash += (w.cheek.vain - b.x.mash) * (STEP / CALMER);
  if (!hammers(b)) b.x.vain += STEP;
}
/** For some time already he only hammers the buttons. */
export const hammers = (b: Boss) => b.x.mash >= HAMMERS;
/** Is it time for a lesson? The partner has to be there for it. */
export function wantsLesson(w: World, b: Boss): boolean {
  return isDue(w, b) && w.cheek.idle < AID.away && active(w).carries === undefined && teacherOf(w) !== null;
}
const isDue = (w: World, b: Boss) => w.state.phase === "boss" && w.tune.aid > 0 && !b.x.teach && b.x.vain >= b.x.due && !hammers(b);
/** The finger is off the glass for a short while: a boss who would give a lesson now waits for him, and starts nothing. */
export const waitsForHim = (w: World, b: Boss) => isDue(w, b) && w.cheek.idle >= AID.away && w.cheek.idle < AID.back;
export function teacherOf(w: World): Body | null {
  const u = partnerOf(w);
  return u && isFit(u) && u.act !== "squashed" ? u : null;
}
export function beginLesson(b: Boss): void {
  b.x.teach = 1;
  b.x.due = b.x.vain + AID.next[Math.min(b.x.shows, AID.next.length - 1)];
  b.x.shows++;
}
/** He has got on. Whoever needed a lesson before gets the next one sooner. */
export function gotOn(b: Boss): void {
  b.x.vain = b.x.teach = 0;
  b.x.due = b.x.shows ? AID.soon : AID.first;
}
/**
 * The child plays Super Sprinkle and has needed a lesson: when her sprinkles hold the boss, or his mouth is open for her, the partner kicks for her.
 * True when the ball is on its way.
 */
export function mateKicks(w: World, b: Boss, x: number, z: number): boolean {
  const u = teacherOf(w);
  if (!u || !b.x.shows || !w.tune.aid || hammers(b) || canKick(active(w)) || !canKick(u) || w.state.ball.state !== "ready") return false;
  const dx = x - u.pos[0];
  const dz = z - u.pos[2];
  const d = hyp(dx, dz) || 1;
  if (d > BALL.range - 1 || cast(w.ground, u.pos[0], u.pos[2], dx / d, dz / d, d, BALL.r, "ball") < d - 1.5) return false;
  w.shot.heading = headingOf(dx, dz);
  kick(w, u);
  return true;
}
/** Dizzy as he is, he staggers to a player who needed a lesson and does not find him. */
export function stagger(w: World, b: Boss, speed: number, r: number): void {
  const a = active(w).pos;
  const d = flatDist(a, b.pos);
  if (!b.x.shows || !w.tune.aid || hammers(b) || d < 1.8) return;
  b.pos[0] += ((a[0] - b.pos[0]) / d) * speed * STEP;
  b.pos[2] += ((a[2] - b.pos[2]) / d) * speed * STEP;
  pushOut(w.ground, b.pos, r);
}
