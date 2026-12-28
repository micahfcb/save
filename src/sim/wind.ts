import { STEP, type V3 } from "../contract.ts";
import { BOARDS, FANS, MEET, WIND } from "../worlds/papersky.ts";
import { makeDizzy } from "./crooks/state.ts";
import type { WaveIdea } from "./levels/idea.ts";
import { makeSpot, type Spot } from "./bosses/boss.ts";
import { distToLine, headingOf, hyp, wrap } from "./math.ts";
import { pushOut } from "./ground.ts";
import { BALL, CROOK_R, TARGET } from "./tuning.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "./world.ts";

/**
 * World "papersky": fans that turn, and boards of cork. A kick turns a fan a quarter to the right. Then its wind has to grow again, so a fan that is hammered never blows.
 * `props` "fan-<i>": on = notches that it has turned, a little behind while it turns, and it only grows (heading = FANS[i].base + on * 90 degrees). left = how strong it blows, 0 to 1. cool = is it there, 0 to 1.
 * `props` "board-<i>": on = is it there, 0 to 1. left = 1 when the wind blows there now.
 */
const TURN = 0.35;
const GROW = 1.1;
const COMES = 0.7;
/** The thing of the picture and of the target: -2 is fan 0, -3 is fan 1. */
export const fanId = (i: number) => -2 - i;
type Sky = { notch: number[]; fan: boolean[]; board: number };
const skies = new WeakMap<World, Sky>();
export const skyOf = (w: World): Sky => {
  let s = skies.get(w);
  if (!s) skies.set(w, (s = { notch: [0, 0], fan: [true, false], board: 0 }));
  return s;
};
const fanProp = (w: World, i: number) => w.state.props[i];
const boardProp = (w: World, i: number) => w.state.props[FANS.length + i];
/** Another board, and which fans are there. `off`: so many kicks each fan is away from the right notch. */
export function setSky(w: World, board: number, second: boolean, off: [number, number], now = false): void {
  const s = skyOf(w);
  s.board = board;
  s.fan = [true, second];
  BOARDS[board].want.forEach((want, i) => aim(w, i, (want < 0 ? 0 : want) - off[i]));
  if (!now) return;
  FANS.forEach((_, i) => {
    const p = fanProp(w, i);
    p.on = s.notch[i];
    p.left = 1;
    p.cool = s.fan[i] ? 1 : 0;
  });
  BOARDS.forEach((_, i) => (boardProp(w, i).on = i === board ? 1 : 0));
}
/** Turns it on, always to the right, until it stands in this notch. */
function aim(w: World, i: number, notch: number): void {
  const s = skyOf(w);
  s.notch[i] += (((notch - s.notch[i]) % 4) + 4) % 4;
}
const isRight = (w: World, i: number) => {
  const want = BOARDS[skyOf(w).board].want[i];
  return want < 0 || (((skyOf(w).notch[i] - want) % 4) + 4) % 4 === 0;
};
/** The next fan that has to be turned, or -1: the wind blows to the board. */
export const wrongFan = (w: World) => FANS.findIndex((_, i) => skyOf(w).fan[i] && !isRight(w, i));
export const fanThere = (w: World, i: number) => skyOf(w).fan[i] && (fanProp(w, i).cool ?? 0) > 0.9;
export const windHeading = (w: World, i: number) => FANS[i].base + (skyOf(w).notch[i] * Math.PI) / 2;
export const blows = (w: World, i: number) => fanThere(w, i) && fanProp(w, i).left >= 1;
export const boardThere = (w: World) => boardProp(w, skyOf(w).board).on > 0.95;
/** The path of the wind of a fan: how far it goes, and what is at its end: a board, "fan" the second one, or nothing. */
export type Lane = { dx: number; dz: number; far: number; end: "board" | "fan" | null };
const lane: Lane = { dx: 0, dz: 0, far: 0, end: null };
export function laneOf(w: World, i: number): Lane {
  const h = windHeading(w, i);
  lane.dx = Math.sin(h);
  lane.dz = -Math.cos(h);
  lane.far = WIND.far;
  lane.end = null;
  const f = FANS[i].pos;
  const hits = (p: V3, aside: number) => {
    const along = (p[0] - f[0]) * lane.dx + (p[2] - f[2]) * lane.dz;
    return along > 2 && Math.abs((p[0] - f[0]) * lane.dz - (p[2] - f[2]) * lane.dx) < aside ? along : 0;
  };
  const b = hits(BOARDS[skyOf(w).board].pos, 0.8);
  const e = i === 0 && skyOf(w).fan[1] ? hits(MEET, 0.8) : 0;
  if (b) {
    lane.far = b;
    lane.end = "board";
  } else if (e) {
    lane.far = e;
    lane.end = "fan";
  }
  return lane;
}
export function inWind(w: World, i: number, x: number, z: number, aside = WIND.half): boolean {
  if (!blows(w, i)) return false;
  const l = laneOf(w, i);
  const f = FANS[i].pos;
  const along = (x - f[0]) * l.dx + (z - f[2]) * l.dz;
  return along > 1 && along < l.far + 0.5 && Math.abs((x - f[0]) * l.dz - (z - f[2]) * l.dx) < aside;
}
export function turnFan(w: World, i: number): void {
  skyOf(w).notch[i]++;
  fanProp(w, i).left = 0;
  say(w, { type: "boss", what: isRight(w, i) ? "aimed" : "click", pos: at(FANS[i].pos), stage: w.state.boss?.stage ?? 0 });
}
export function stepSky(w: World): void {
  const s = skyOf(w);
  FANS.forEach((_, i) => {
    const p = fanProp(w, i);
    const there = p.cool ?? 0;
    p.cool = Math.max(0, Math.min(1, there + (s.fan[i] ? STEP : -STEP) / COMES));
    if (p.on < s.notch[i]) {
      p.on = Math.min(s.notch[i], p.on + STEP / TURN);
      p.left = 0;
    } else p.left = p.cool < 1 ? 0 : Math.min(1, p.left + STEP / GROW);
  });
  let to = -1;
  for (let i = 0; i < FANS.length; i++) if (blows(w, i) && laneOf(w, i).end === "board") to = s.board;
  BOARDS.forEach((_, i) => {
    const p = boardProp(w, i);
    p.on = Math.max(0, Math.min(1, p.on + (i === s.board ? STEP : -STEP) / COMES));
    p.left = i === to ? 1 : 0;
  });
}

const spots = FANS.map((_, i): Spot => ({ ...makeSpot(fanId(i)), x: FANS[i].pos[0], z: FANS[i].pos[2], r: 1.35 }));
const HAMMERS = 4;
/** What a kick can mean: a fan that blows to the wrong side. One that is right is left alone, unless the thumb points at it, or somebody only hammers. */
export function fanSpots(w: World, list: Spot[]): void {
  const a = active(w).pos;
  FANS.forEach((f, i) => {
    if (!fanThere(w, i)) return;
    const right = isRight(w, i);
    if (right && w.cheek.vain < HAMMERS && !(w.stick !== null && Math.abs(wrap(headingOf(f.pos[0] - a[0], f.pos[2] - a[2]) - w.stick)) < TARGET.cone / 2)) return;
    spots[i].sure = !right;
    spots[i].pick = skyOf(w).fan[1];
    list.push(spots[i]);
  });
}
const kicked = new WeakMap<World, number>();
/** A ball flew along here: it turns the fan that it meets. */
export function ballAtFan(w: World, x: number, z: number, tx: number, tz: number): "hit" | null {
  for (let i = 0; i < FANS.length; i++) {
    const p = FANS[i].pos;
    if (!fanThere(w, i) || kicked.get(w) === w.kick.id || distToLine(p[0], p[2], x, z, tx, tz) > 1 + BALL.r) continue;
    kicked.set(w, w.kick.id);
    turnFan(w, i);
    return "hit";
  }
  return null;
}
export function bombAtFan(w: World, x: number, z: number, r: number): boolean {
  const i = FANS.findIndex((f, k) => fanThere(w, k) && hyp(f.pos[0] - x, f.pos[2] - z) < r + 0.6);
  if (i < 0) return false;
  turnFan(w, i);
  return true;
}

/** Which board hangs there in which wave, and how many kicks the fan needs. */
const WAVES: { board: number; off: number }[] = [{ board: 0, off: 1 }, { board: 1, off: 2 }, { board: 0, off: 2 }, { board: 1, off: 3 }];
const BLOW = 13;
const PUSH = 2.6;
/** So often the wind has to catch somebody until the sign rests. */
const KNOWS = 3;
const FIRST = 1.2;
/** Who is on his way to the board now. */
const flying = new WeakMap<World, Set<number>>();
const some: Spot[] = [];

/** In the waves. `state.idea.x`: caught (how many the wind blew into the board). `parts`: the fans. */
export const wind: WaveIdea = {
  start(w, wave) {
    const caught = w.state.idea?.x.caught ?? 0;
    w.state.idea = { x: { caught }, parts: FANS.map((f, i) => ({ id: `fan-${i}`, pos: at(f.pos), heading: 0, act: "", t: 0, dur: 0 })) };
    flying.set(w, new Set());
    const { board, off } = WAVES[Math.min(wave, WAVES.length) - 1];
    setSky(w, board, false, [off, 0], wave === 1 || !(fanProp(w, 0).cool ?? 0));
  },
  step(w) {
    stepSky(w);
    if (!blows(w, 0)) return;
    const l = laneOf(w, 0);
    const list = flying.get(w)!;
    const p = BOARDS[skyOf(w).board].pos;
    for (const u of units(w)) {
      if (u.side !== "crook") continue;
      if (list.has(u.id)) {
        // Somebody has lifted him on the way.
        if (u.act !== "dizzy") list.delete(u.id);
        else if (l.end !== "board" || hyp(p[0] - u.pos[0], p[2] - u.pos[2]) < 1.5) {
          list.delete(u.id);
          if (l.end !== "board") continue;
          w.state.idea!.x.caught++;
          say(w, { type: "boss", what: "splat", pos: at(u.pos), stage: 0 });
        } else {
          u.pos[0] += ((p[0] - u.pos[0]) / flatDist(p, u.pos)) * BLOW * STEP;
          u.pos[2] += ((p[2] - u.pos[2]) / flatDist(p, u.pos)) * BLOW * STEP;
        }
        continue;
      }
      if (!isAwake(u) || !inWind(w, 0, u.pos[0], u.pos[2])) continue;
      if (l.end === "board" && boardThere(w)) {
        if (hyp(p[0] - u.pos[0], p[2] - u.pos[2]) < 1.8) continue;
        list.add(u.id);
        makeDizzy(w, u);
        say(w, { type: "boss", what: "whoosh", pos: at(u.pos), stage: 0 });
      } else {
        u.pos[0] += l.dx * PUSH * STEP;
        u.pos[2] += l.dz * PUSH * STEP;
        pushOut(w.ground, u.pos, CROOK_R);
      }
    }
  },
  spots(w) {
    some.length = 0;
    fanSpots(w, some);
    // A bad guy near him is what the kick is for.
    const a = active(w).pos;
    if (w.stick === null && some.length && units(w).some((u) => isAwake(u) && flatDist(u.pos, a) < flatDist(FANS[0].pos, a) + 1)) some.length = 0;
    return some;
  },
  ball: ballAtFan,
  bomb: (w, x, z, r) => bombAtFan(w, x, z, r),
  hint(w) {
    if (w.state.idea!.x.caught >= KNOWS || w.state.phaseT < FIRST) return null;
    const i = wrongFan(w);
    if (i < 0) return null;
    return { hint: "fan", at: FANS[i].pos, first: flatDist(FANS[i].pos, active(w).pos) < 9 };
  },
};
