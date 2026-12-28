import { STEP, type Boss, type V3 } from "../contract.ts";
import { FLOWERS, SNAIL_HOME, SPRING } from "../worlds/gianthedge.ts";
import { makeSpot, type Spot } from "./bosses/boss.ts";
import { distToLine, headingOf, hyp, turnTo } from "./math.ts";
import { BALL } from "./tuning.ts";
import { active, at, flatDist, say, type World } from "./world.ts";

type Part = NonNullable<Boss["parts"]>[number];
export type Garden = { parts: Part[]; x: Record<string, number> };

export const FLOWER_LEFT = -2, FLOWER_RIGHT = -3, FILL = -4, SHOO = -6;
export const CAN = 3, SNAIL = 4, DROPS = 3;
const GROWTH = ["seed", "sprout", "bud", "bloom"];
const REACH = 1.95, SHELL_R = 0.85, NIBBLE = 2.2, HIDE = 5.2;
const CAN_TIME = { pour: 0.56, fill: 0.66 };
const snailSpot = makeSpot(SHOO);

export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

export function garden(wave = false, count = 1, refill = false): Garden {
  const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
  return {
    parts: [
      part("flower-left", FLOWERS[0], "seed"),
      part("flower-right", FLOWERS[1], count > 1 ? "seed" : "hidden"),
      part("spring", SPRING, wave || refill ? "ready" : "hidden"),
      part("can", SPRING, "held"),
      part("snail", SNAIL_HOME, "hidden"),
    ],
    x: { left: 0, right: 0, water: DROPS, plant: -1, need: 0, snail: -1, byr: -1, refill: refill || wave ? 1 : 0 },
  };
}

export function weedEvent(w: World, what: string, pos: V3): void {
  say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });
}

export const growth = (g: Garden, i: number) => i === 1 ? g.x.right : g.x.left;
export function grow(g: Garden, i: number, value: number): void {
  if (i === 1) g.x.right = value;
  else g.x.left = value;
  go(g.parts[i], GROWTH[value]);
}

const busy = (g: Garden) => g.parts[CAN].act !== "held";
const snailAwake = (g: Garden) => ["crawl", "nibble"].includes(g.parts[SNAIL].act);
const validFlower = (g: Garden, i: number) => g.parts[i].act !== "hidden" && growth(g, i) < DROPS;

export function blocked(g: Garden, i: number, x: number, z: number): boolean {
  if (!snailAwake(g)) return false;
  const [sx, , sz] = g.parts[SNAIL].pos, [px, , pz] = g.parts[i].pos;
  return hyp(sx - x, sz - z) < hyp(px - x, pz - z) + 0.3 && distToLine(sx, sz, x, z, px, pz) < SHELL_R;
}

export function grabGarden(g: Garden, x: number, z: number, reach: number): number | null {
  let best = Math.min(reach, REACH), id: number | null = null;
  function offer(i: number): void {
    const [px, , pz] = g.parts[i].pos, d = hyp(px - x, pz - z);
    if (d < best) { best = d; id = -2 - i; }
  }
  if (snailAwake(g)) offer(SNAIL);
  if (busy(g)) return id;
  if (g.x.refill && g.x.water < DROPS) offer(2);
  if (g.x.water > 0) for (const i of [0, 1]) if (validFlower(g, i) && !blocked(g, i, x, z)) offer(i);
  return id;
}

export function shoo(w: World, g: Garden): boolean {
  if (!snailAwake(g)) return false;
  go(g.parts[SNAIL], "shell", HIDE);
  weedEvent(w, "shoo", g.parts[SNAIL].pos);
  return true;
}

export function useGarden(w: World, g: Garden, id: number, by = active(w).id): boolean {
  if (id === SHOO) return shoo(w, g);
  if (busy(g)) return false;
  const i = -2 - id, can = g.parts[CAN];
  if (id === FILL && g.x.refill && g.x.water < DROPS) {
    g.x.byr = by;
    go(can, "fill", CAN_TIME.fill);
    go(g.parts[2], "fill", CAN_TIME.fill);
    weedEvent(w, "fill", SPRING);
    return true;
  }
  if ((id !== FLOWER_LEFT && id !== FLOWER_RIGHT) || g.x.water <= 0 || !validFlower(g, i)) return false;
  g.x.byr = by;
  g.x.plant = i;
  go(can, "pour", CAN_TIME.pour);
  weedEvent(w, "pour", g.parts[i].pos);
  return true;
}

/** Each watering action uses one measure and returns the watered flower at contact. */
export function stepGarden(w: World, g: Garden): number {
  for (const p of g.parts) p.t += STEP;
  const can = g.parts[CAN];
  if (can.act === "hidden") return -1;
  const u = w.byId.get(g.x.byr) ?? active(w);
  if (can.act === "held") {
    const h = active(w).heading, a = active(w).pos;
    can.pos = [a[0] + Math.cos(h) * 0.58, a[1] + 0.73, a[2] + Math.sin(h) * 0.58];
    can.heading = h;
    return -1;
  }
  const filling = can.act === "fill";
  const p = filling ? SPRING : g.parts[g.x.plant].pos;
  const d = flatDist(u.pos, p), dx = d > 0.1 ? (u.pos[0] - p[0]) / d : 0, dz = d > 0.1 ? (u.pos[2] - p[2]) / d : 1;
  const i = g.x.plant;
  can.pos = [p[0] + dx * 0.57, filling ? 0.58 : 0.83 + growth(g, i) * 0.28, p[2] + dz * 0.57];
  can.heading = headingOf(-dx, -dz);
  if (can.t < can.dur) return -1;
  go(can, "held");
  if (filling) {
    g.x.water = DROPS;
    go(g.parts[2], "ready");
    weedEvent(w, "filled", SPRING);
    return -1;
  }
  g.x.plant = -1;
  if (g.x.refill) g.x.water--;
  grow(g, i, Math.min(DROPS, growth(g, i) + 1));
  weedEvent(w, growth(g, i) === DROPS ? "bloom" : "grow", p);
  return i;
}

function hurry(p: Part, pos: V3, speed: number): number {
  const dx = pos[0] - p.pos[0], dz = pos[2] - p.pos[2], d = hyp(dx, dz);
  if (d < 0.05) return d;
  const m = Math.min(d, speed * STEP) / d;
  p.pos[0] += dx * m;
  p.pos[2] += dz * m;
  p.heading = turnTo(p.heading, headingOf(dx, dz), 2.7 * STEP);
  return d;
}

export function startSnail(g: Garden, home: V3, delay: number): void {
  const snail = g.parts[SNAIL];
  snail.pos = at(home);
  go(snail, "retreat", delay);
}

/** The snail advertises dinner before taking one measure, and complete flowers are safe. */
export function stepSnail(w: World, g: Garden, target: number, home: V3, speed: number, face = -1): void {
  const snail = g.parts[SNAIL];
  if (snail.act === "hidden") return;
  if (snail.act === "shell") {
    if (snail.t >= snail.dur) go(snail, "retreat", 0.65);
    return;
  }
  if (snail.act === "retreat") {
    if (hurry(snail, home, 2.8) > 0.3 || snail.t < snail.dur || target < 0) return;
    g.x.snail = target;
    go(snail, "crawl");
  }
  const i = g.x.snail;
  if (i < 0 || !validFlower(g, i)) {
    g.x.snail = -1;
    go(snail, "retreat", 0.8);
    return;
  }
  const p = g.parts[i].pos, mouth: V3 = [p[0] + 0.45, 0, p[2] + face * 0.80];
  if (snail.act === "crawl") {
    if (hurry(snail, mouth, speed) > 0.16) return;
    snail.heading = headingOf(p[0] - snail.pos[0], p[2] - snail.pos[2]);
    go(snail, "nibble", NIBBLE);
    weedEvent(w, "nibble", p);
  } else if (snail.t >= snail.dur) {
    const before = growth(g, i);
    if (before > 0) {
      grow(g, i, before - 1);
      weedEvent(w, "bite", p);
    }
    g.x.snail = -1;
    go(snail, "retreat", 0.8);
  }
}

export function snailSpots(g: Garden): readonly Spot[] {
  if (!snailAwake(g)) return [];
  const p = g.parts[SNAIL];
  snailSpot.x = p.pos[0];
  snailSpot.z = p.pos[2];
  snailSpot.r = SHELL_R;
  return [snailSpot];
}

export function snailBall(w: World, g: Garden, x: number, z: number, tx: number, tz: number): "hit" | null {
  const p = g.parts[SNAIL].pos;
  return distToLine(p[0], p[2], x, z, tx, tz) <= SHELL_R + BALL.r && shoo(w, g) ? "hit" : null;
}

export function snailBomb(w: World, g: Garden, x: number, z: number, r: number): boolean {
  const p = g.parts[SNAIL].pos;
  return hyp(x - p[0], z - p[2]) <= r + SHELL_R && shoo(w, g);
}
