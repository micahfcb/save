import { STEP, type Input } from "../contract.ts";
import { hyp } from "./math.ts";
import { HERO, tune } from "./tuning.ts";
import { active, isTurned, units, type Body, type World } from "./world.ts";

/**
 * Nobody catches them, and the player only hammers the button, or does nothing at all: then the crooks get cheeky.
 * Slowly more of them attack, sooner after each other, ahead of a hero who runs, cracks stay, and grabbers come. So a player without
 * a plan loses in the end. Whoever looks around, flies about, tries a button or takes a break is left in peace, however slow he is.
 * One catch, or one good hit on a boss, and all of it is over. It also goes away by itself, faster than it came.
 */
const CHEEK = {
  /** Seconds without a catch before it can begin. In the very first wave of the game twice as long. */
  after: 60,
  /** From nothing to the full, and back. */
  grow: 80,
  fade: 25,
  /** Presses that reach nobody, or that follow the last one after less than `again` seconds, because the aim finds somebody nearly always. Each one counts less and less within some seconds: so many together are hammering. */
  memory: 8,
  mash: 8,
  most: 16,
  again: 0.6,
  /** Seconds without a finger on the glass. */
  away: 40,
};

export type Cheek = { quiet: number; vain: number; idle: number; /** Seconds at the full. */ long: number; held: boolean; grabs: boolean; /** Seconds since the last press of each button. */ sinceHit: number; sinceGrab: number };
export const createCheek = (): Cheek => ({ quiet: 0, vain: 0, idle: 0, long: 0, held: false, grabs: false, sinceHit: 9, sinceGrab: 9 });

export function calmDown(w: World): void {
  w.cheek.quiet = 0;
  w.cheek.long = 0;
  w.cheeky = 0;
}

/** Before the hero has used the press, so both buttons still show what they would do. */
export function readFinger(w: World, input: Input): void {
  const c = w.cheek;
  const s = w.state;
  c.vain *= 1 - STEP / CHEEK.memory;
  c.sinceHit += STEP;
  c.sinceGrab += STEP;
  c.idle = input.action || input.grab || input.swap || hyp(input.move[0], input.move[1]) > HERO.deadZone ? 0 : c.idle + STEP;
  if (input.action && !c.held) {
    // Pressing while a power fills up again is waiting, not hammering.
    if (s.button !== "power" || s.powerBack! >= 1) {
      const empty = (s.button === "kick" && s.ball.state !== "ready") || (s.button === "bomb" && s.bombBack < 1);
      if (s.button === "none" || empty || (s.target === null && s.prop === null) || c.sinceHit < CHEEK.again) c.vain++;
      c.sinceHit = 0;
    }
  }
  if (input.grab && !c.grabs) {
    if (s.grabs === "none" || c.sinceGrab < CHEEK.again) c.vain++;
    c.sinceGrab = 0;
  }
  c.vain = Math.min(c.vain, CHEEK.most);
  c.held = input.action;
  c.grabs = !!input.grab;
}

export function stepCheek(w: World): void {
  const c = w.cheek;
  const s = w.state;
  if (s.phase !== "wave" && s.phase !== "boss") return;
  for (const e of s.events) {
    if (e.type === "toss" && e.unit === s.active && (e.route === "weak" || e.route === "miss")) c.vain += 2;
    if (e.type === "jailed" || (e.type === "ballHit" && e.unit < 0) || (e.type === "boss" && (e.what === "pull" || e.what === "bong"))) {
      calmDown(w);
      return;
    }
  }
  c.quiet += STEP;
  const first = s.setup.world === "painting" && s.setup.round === 1 && s.wave === 1 && s.phase === "wave";
  const after = CHEEK.after * (first ? 2 : 1) * (1 + Math.max(0, w.tune.ease));
  const grows = c.quiet > after && (c.vain > CHEEK.mash || (c.idle > CHEEK.away && active(w).carries === undefined));
  w.cheeky = Math.max(0, Math.min(1, w.cheeky + (grows ? STEP / CHEEK.grow : -STEP / CHEEK.fade)));
  c.long = w.cheeky === 1 ? c.long + STEP : w.cheeky > 0.5 ? c.long : 0;
  s.cheeky = w.cheeky;
}

/**
 * Help in the middle of a level: each time the hero he plays is turned, everything is as gentle as after a lost try more,
 * up to three. It stays until the level ends. Nothing is announced, and nobody has to lose first.
 */
export function helpOut(w: World): void {
  w.mercy = Math.min(3, w.mercy + 1);
}
/** Whenever one of the five is hit, turned or well again, or another one is played. With few left, or with the played hero in danger, a boss takes longer breaks. */
export function breathe(w: World): void {
  const s = w.state;
  Object.assign(w.tune, tune({ ...s.setup, losses: Math.min(3, s.setup.losses + w.mercy) }), w.trial);
  const careful = active(w).cracked ? CAREFUL : 1;
  const long = breaks(w);
  // With three or fewer the crooks take their time already (patience).
  if (fitOnes(w) > 3) w.tune.attackGap *= careful;
  w.tune.bossGap *= long;
  w.tune.bossRest *= long;
}
/** So many times as long are the breaks of a boss now. */
export const breaks = (w: World) => (BREAK[fitOnes(w)] ?? 1) * (active(w).cracked ? CAREFUL : 1);
/** Nobody plays him and he is in danger: he sees every sign on the ground. So the player loses no friend whom he could not help. */
export const wary = (w: World, u: Body) => w.cheeky < 0.5 && (!!u.cracked || (w.state.phase === "boss" && !!w.boss?.bait?.(w)));
const BREAK = [4, 4, 3, 1.7];
const CAREFUL = 2.4;
/** Heroes of the five who can be played now. */
export function fitOnes(w: World): number {
  let fit = 0;
  for (const u of units(w)) if (u.mind.team && !isTurned(u)) fit++;
  return fit;
}
/** Few are left, so the next attack takes its time: he can breathe and free a friend. 1 with four or five of them. */
const LEFT = [4, 4, 3.5, 2, 1, 1];
export function patience(w: World): number {
  if (w.cheeky > 0.3) return 1;
  return LEFT[Math.min(5, fitOnes(w))];
}
