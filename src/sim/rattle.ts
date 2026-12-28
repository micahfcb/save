import { STEP, type Boss, type V3 } from "../contract.ts";
import { REEF, SWIM } from "../worlds/rattlereef.ts";
import { makeDizzy } from "./crooks/state.ts";
import type { WaveIdea } from "./levels/idea.ts";
import { makeSpot, type Spot } from "./bosses/boss.ts";
import { cast } from "./ground.ts";
import { distToLine, headingOf, hyp, wrap } from "./math.ts";
import { BALL, TARGET } from "./tuning.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "./world.ts";

/**
 * World "rattlereef": the big rattle and the hoop with a net, for the waves and for the fight. A kick sends the rattle away from whoever kicks. When the hoop lies about there, it rolls right into the net.
 * `parts` of the boss or of the wave:
 *   [0] "toy"   act: lies, roll (`dur`), rings (it lies somewhere else and rattles), net (it is in the net and rattles), held (he plays with it), back (it flies home, `dur`), hid (in a clam)
 *   [1] "hoop"  act: stands, full (somebody hangs in it). heading: a thing that goes through it flies there
 * `x` of both: ok (1: from where he stands now it would go into the hoop), ah (heading in which it would go), near (1: he is near enough to be shown that). fx, fz, tx, tz: its way.
 */
export const TOY = { r: 0.8, speed: 12.5, miss: 7.5, home: 0.75, see: 7.5 };
/** So far behind the ring the rattle lies in the net. */
export const BAG = 1.1;
/** So far behind the rattle somebody has to stand. */
const BEHIND = 2.5;
export const toyX = () => ({ ok: 0, ah: 0, near: 0, toy: 0, pick: 0, fx: 0, fz: 0, tx: 0, tz: 0, into: 0, swim: 0 });
export type BossPart = NonNullable<Boss["parts"]>[number];
export type Toy = { x: Record<string, number>; parts: BossPart[] };

export function set(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
/** Everything as in the beginning of a round. */
export function layOut(o: Toy, reef: (typeof REEF)[number]): void {
  const [toy, hoop] = o.parts;
  toy.pos = at(reef.toy);
  hoop.pos = at(reef.hoop);
  hoop.heading = headingOf(reef.hoop[0] - reef.toy[0], reef.hoop[2] - reef.toy[2]);
  toy.heading = 0;
  set(toy, "lies");
  set(hoop, "stands");
}
export const makeParts = (): BossPart[] => ["toy", "hoop"].map((id) => ({ id, pos: [0, 0, 0] as V3, heading: 0, act: "", t: 0, dur: 0 }));

const way = (o: Toy, i: number) => headingOf(o.parts[1].pos[0] - o.parts[i].pos[0], o.parts[1].pos[2] - o.parts[i].pos[2]);
/** Where somebody has to stand so that the kick goes into the hoop. */
export function standing(o: Toy, i = 0): V3 {
  const p = o.parts[i].pos;
  const h = way(o, i);
  return [p[0] - Math.sin(h) * BEHIND, 0, p[2] + Math.cos(h) * BEHIND];
}
/** Each step: what a kick from here would do. */
export function look(w: World, o: Toy, cone: number, i = 0): void {
  const a = active(w).pos;
  const p = o.parts[i].pos;
  const same = o.x.pick === i;
  o.x.pick = i;
  o.x.ah = headingOf(p[0] - a[0], p[2] - a[2]);
  o.x.near = o.parts[i].act === "lies" && flatDist(a, p) < TOY.see ? 1 : 0;
  // Whoever is right stays right, so the mark does not flicker.
  o.x.ok = Math.abs(wrap(o.x.ah - way(o, i))) < cone * (same && o.x.ok ? 1 : 0.9) ? 1 : 0;
}
/** The hoop swims round the rattle, to and fro. */
export function swim(o: Toy, reef: (typeof REEF)[number]): void {
  o.x.swim += STEP;
  const h = Math.sin((o.x.swim / SWIM.every) * Math.PI * 2) * SWIM.side;
  const p = o.parts[1].pos;
  p[0] = reef.toy[0] + Math.sin(h) * SWIM.r;
  p[2] = reef.toy[2] - Math.cos(h) * SWIM.r;
  o.parts[1].heading = h;
}
/** It rolls away from (x, z). True when it goes into the hoop. */
export function kickToy(w: World, o: Toy, x: number, z: number, cone: number, may = true, i = 0): boolean {
  const toy = o.parts[i], hoop = o.parts[1];
  const h = way(o, i);
  o.x.toy = i;
  const mine = headingOf(toy.pos[0] - x, toy.pos[2] - z);
  const into = may && Math.abs(wrap(mine - h)) < cone;
  const go = into ? h : mine;
  o.x.fx = toy.pos[0];
  o.x.fz = toy.pos[2];
  const far = into ? hyp(hoop.pos[0] - toy.pos[0], hoop.pos[2] - toy.pos[2]) + BAG : Math.max(1, cast(w.ground, toy.pos[0], toy.pos[2], Math.sin(go), -Math.cos(go), TOY.miss, TOY.r, "ball"));
  o.x.tx = o.x.fx + Math.sin(go) * far;
  o.x.tz = o.x.fz - Math.cos(go) * far;
  o.x.into = into ? 1 : 0;
  if (into) hoop.heading = h;
  toy.heading = go;
  set(toy, "roll", Math.max(0.3, far / TOY.speed));
  say(w, { type: "boss", what: into ? "sent" : "astray", pos: at(toy.pos), stage: w.state.boss?.stage ?? 0 });
  return into;
}
/** It flies back to its place, or to another one. */
export function sendHome(w: World, o: Toy, to: V3): void {
  const toy = o.parts[o.x.toy];
  o.x.fx = toy.pos[0];
  o.x.fz = toy.pos[2];
  o.x.tx = to[0];
  o.x.tz = to[2];
  set(toy, "back", TOY.home);
  say(w, { type: "boss", what: "back", pos: at(toy.pos), stage: w.state.boss?.stage ?? 0 });
}
export function stepToy(w: World, o: Toy): void {
  const toy = o.parts[o.x.toy], hoop = o.parts[1];
  toy.t += STEP;
  hoop.t += STEP;
  if (toy.act !== "roll" && toy.act !== "back") return;
  const k = Math.min(1, toy.t / toy.dur);
  const e = toy.act === "roll" ? 1 - (1 - k) ** 1.7 : k;
  toy.pos[0] = o.x.fx + (o.x.tx - o.x.fx) * e;
  toy.pos[2] = o.x.fz + (o.x.tz - o.x.fz) * e;
  toy.pos[1] = toy.act === "back" ? Math.sin(k * Math.PI) * 2.6 : o.x.into ? Math.sin(k * Math.PI * 0.5) * 1.1 : Math.abs(Math.sin(k * 9)) * 0.5 * (1 - k);
  if (k < 1) return;
  const home = toy.act === "back";
  set(toy, home ? "lies" : o.x.into ? "net" : "rings");
  if (!home) say(w, { type: "boss", what: o.x.into ? "goal" : "rings", pos: at(toy.pos), stage: w.state.boss?.stage ?? 0 });
}

const spots: Record<number, Spot> = { 0: { ...makeSpot(-2), r: TOY.r }, 2: { ...makeSpot(-4), r: TOY.r } };
/** It has the mark only when the kick would go into the hoop. */
export function toySpot(o: Toy, list: Spot[], i = 0): void {
  const toy = o.parts[i], spot = spots[i];
  if (toy.act !== "lies") return;
  spot.x = toy.pos[0];
  spot.z = toy.pos[2];
  spot.sure = o.x.pick === i && o.x.ok > 0;
  list.push(spot);
}
export function meets(o: Toy, x: number, z: number, tx: number, tz: number, i = 0): boolean {
  const toy = o.parts[i];
  return toy.act === "lies" && distToLine(toy.pos[0], toy.pos[2], x, z, tx, tz) < TOY.r + BALL.r;
}

/** Where they lie in each wave. */
const WAVES: (typeof REEF)[number][] = [REEF[0], { toy: [0, 0, 0.6], hoop: [3.4, 0, -6.4], cone: 0.95 }, REEF[1]];
const some: Spot[] = [];
const KNOWS = 3, FIRST = 1.2, MOST = 4, NEAR = 5.5, PULL = 13;
/** Who is on his way into the net now. */
const drawn = new WeakMap<World, Set<number>>();
const it = (w: World) => w.state.idea as unknown as Toy;
const reefOf = (w: World) => WAVES[Math.min(w.state.wave, WAVES.length) - 1];

/** In the waves: bad guys near the rattle or the hoop run after it as well, and hang in the net. `x.caught`: how many. */
export const rattles: WaveIdea = {
  start(w, wave) {
    const caught = w.state.idea?.x.caught ?? 0;
    w.state.idea = { x: { caught, ...toyX() }, parts: makeParts() };
    drawn.set(w, new Set());
    layOut(it(w), WAVES[Math.min(wave, WAVES.length) - 1]);
  },
  step(w) {
    const o = it(w);
    const [toy, hoop] = o.parts;
    stepToy(w, o);
    look(w, o, reefOf(w).cone);
    const list = drawn.get(w)!;
    if (toy.act === "roll" && o.x.into)
      for (const u of units(w)) {
        if (!isAwake(u) || list.size >= MOST || Math.min(flatDist(u.pos, toy.pos), flatDist(u.pos, hoop.pos)) > NEAR) continue;
        list.add(u.id);
        makeDizzy(w, u);
        say(w, { type: "boss", what: "follow", pos: at(u.pos), stage: 0 });
      }
    let i = 0;
    for (const id of list) {
      const u = w.byId.get(id);
      i++;
      if (!u || u.act !== "dizzy") {
        list.delete(id);
        continue;
      }
      // Beside each other before the net, so that everybody can be lifted.
      const x = hoop.pos[0] + Math.cos(hoop.heading) * (i - 2.5) * 0.9, z = hoop.pos[2] + Math.sin(hoop.heading) * (i - 2.5) * 0.9, d = hyp(x - u.pos[0], z - u.pos[2]);
      if (d < 0.4) {
        list.delete(id);
        o.x.caught++;
        set(hoop, "full");
        say(w, { type: "boss", what: "caught", pos: at(u.pos), stage: 0 });
        continue;
      }
      u.pos[0] += ((x - u.pos[0]) / d) * Math.min(d, PULL * STEP);
      u.pos[2] += ((z - u.pos[2]) / d) * Math.min(d, PULL * STEP);
    }
    if ((toy.act === "net" && toy.t > 3) || (toy.act === "rings" && toy.t > 1.2)) {
      set(hoop, "stands");
      sendHome(w, o, reefOf(w).toy);
    }
  },
  spots(w) {
    some.length = 0;
    const o = it(w);
    toySpot(o, some);
    // A bad guy near him is what the kick is for, unless he points at the rattle.
    const a = active(w).pos, t = o.parts[0].pos;
    const points = w.stick !== null && Math.abs(wrap(headingOf(t[0] - a[0], t[2] - a[2]) - w.stick)) < TARGET.cone;
    if (some.length && !o.x.ok && !points) some.length = 0;
    return some;
  },
  ball(w, x, z, tx, tz) {
    const o = it(w);
    if (!meets(o, x, z, tx, tz)) return null;
    kickToy(w, o, x, z, reefOf(w).cone);
    return "hit";
  },
  bomb(w, x, z, r) {
    const o = it(w), t = o.parts[0], a = active(w).pos;
    if (t.act !== "lies" || hyp(t.pos[0] - x, t.pos[2] - z) > r + TOY.r) return false;
    kickToy(w, o, a[0], a[2], reefOf(w).cone);
    return true;
  },
  hint(w) {
    const o = it(w), t = o.parts[0];
    if (o.x.caught >= KNOWS || w.state.phaseT < FIRST || t.act !== "lies") return null;
    const first = flatDist(t.pos, active(w).pos) < 9;
    return o.x.ok && o.x.near ? { hint: "rattle", at: t.pos, first } : { hint: "behind", at: standing(o), first };
  },
};
