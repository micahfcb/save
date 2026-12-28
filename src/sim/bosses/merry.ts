/** A saddle carries the hero; stepping in when the real gates line up crosses the bridge. */
import { STEP, type Boss, type Input, type TrailDot as Part, type V3 } from "../../contract.ts";
import { clamp, dirX, dirZ, headingOf, hyp, mix, TAU, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

export const CAROUSEL_CENTER: V3 = [0, 0, -.85];
const C = CAROUSEL_CENTER;
const RADII = [8.3, 5.65, 3.10], DECKS = [.12, .17, .22], SPEEDS = [.34, -.40, .62];
const BUSY = [1, 0, 2], FIRST = [0, 1, 0];
const HUB = 1.65, EDGE = RADII[0] + .55, SOUTH = Math.PI;
const ALIGN = [.36, .42, .50], HOP = .42, SMALL = .49;
const KEY_Z = .29, PULL = 2.15;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const part = (id: string, pos: V3, act: string, dur = 0, heading = SOUTH): Part => ({ id, pos: at(pos), act, heading, t: 0, dur });
const boss = (w: World) => w.state.boss!;
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const set = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, stage: boss(w).stage, pos: at(pos) });
const saddle = (b: Boss, ring: number, seat: number) => b.parts![3 + ring * 3 + seat];
const gate = (b: Boss, ring: number, seat: number) => b.parts![12 + ring * 3 + seat];
const get = (b: Boss, id: string) => b.parts!.find((p) => p.id === id)!;
const phase = (b: Boss, ring: number) => b.x["phase" + ring];
const angle = (b: Boss, ring: number, seat: number) => wrap(phase(b, ring) + seat * TAU / 3);
const rimAngle = (pos: V3) => headingOf(pos[0] - C[0], pos[2] - C[2]);
const empty = (ring: number, seat: number) => seat !== BUSY[ring];
const keyId = (b: Boss) => -2 - b.parts!.indexOf(get(b, "key"));
const rail = (b: Boss) => b.act === "ride" || b.act === "transfer";

export function carouselPoint(a: number, radius: number, y: number): V3 {
  return [C[0] + dirX(a) * radius, y, C[2] + dirZ(a) * radius];
}
function atPoint(p: Part, a: number, radius: number): void {
  p.pos[0] = C[0] + dirX(a) * radius;
  p.pos[2] = C[2] + dirZ(a) * radius;
}
function phases(b: Boss): void {
  for (let ring = 0; ring < 3; ring++) {
    const h = phase(b, ring);
    const deck = b.parts![ring];
    deck.heading = h;
    for (let seat = 0; seat < 3; seat++) {
      const a = angle(b, ring, seat), p = saddle(b, ring, seat), g = gate(b, ring, seat);
      atPoint(p, a, RADII[ring]);
      p.heading = wrap(a + Math.sign(SPEEDS[ring]) * Math.PI / 2);
      set(p, b.x.ring === ring && b.x.seat === seat ? "ridden" : empty(ring, seat) ? "empty" : "busy");
      atPoint(g, a, RADII[ring] - .72);
      g.heading = a;
      set(g, empty(ring, seat) ? "closed" : "off");
    }
  }
  set(get(b, "hubgate"), "closed");
}
function inside(u: Body, h: number): boolean {
  // A small inward stick is enough. The rotating frame supplies the tangential movement.
  return u.mind.vx * -dirX(h) + u.mind.vz * -dirZ(h) > .48;
}
function seatNear(b: Boss, h: number, ring: number): { seat: number; delta: number } {
  let seat = -1, difference = Infinity;
  for (let i = 0; i < 3; i++) {
    if (!empty(ring, i)) continue;
    const delta = Math.abs(wrap(angle(b, ring, i) - h));
    if (delta >= difference) continue;
    seat = i;
    difference = delta;
  }
  return { seat, delta: difference };
}
function pin(u: Body, p: V3): void {
  u.pos[0] = p[0];
  u.pos[2] = p[2];
}
function cue(b: Boss, act: string, pos: V3): void {
  const p = get(b, "guide");
  p.pos[0] = pos[0];
  p.pos[2] = pos[2];
  set(p, act);
}
function bridge(b: Boss, from: V3, to: V3, act: string): void {
  const p = get(b, "bridge");
  set(p, act);
  p.pos[0] = (from[0] + to[0]) / 2;
  p.pos[1] = (from[1] + to[1]) / 2 - .43;
  p.pos[2] = (from[2] + to[2]) / 2;
  p.heading = headingOf(to[0] - from[0], to[2] - from[2]);
  p.dur = flatDist(from, to);
}
function arrival(b: Boss): V3 {
  return b.x.to === 3 ? carouselPoint(SOUTH, HUB - .36, .24) : saddle(b, b.x.to, b.x.toSeat).pos;
}
function transferBridge(b: Boss, a: V3, end: V3, act: string): void {
  // saddle centers sit .46 above the walking surface. The hub target uses its floor directly.
  const dest: V3 = b.x.to === 3 ? [end[0], end[1] + .46, end[2]] : end;
  bridge(b, a, dest, act);
  const h = b.x.to === 3 ? get(b, "hubgate") : gate(b, b.x.to, b.x.toSeat);
  set(gate(b, b.x.ring, b.x.seat), "open");
  set(h, "open");
}
function closeBridge(b: Boss): void {
  const p = get(b, "bridge");
  set(p, "off");
  p.pos[1] = .15;
  p.dur = 0;
  b.x.open = 0;
}
function ride(w: World, b: Boss, u: Body): void {
  const r = b.x.ring, h = angle(b, r, b.x.seat), p = saddle(b, r, b.x.seat);
  const after = r + 1;
  const match = after === 3 ? { seat: 0, delta: Math.abs(wrap(SOUTH - h)) } : seatNear(b, h, after);
  const open = match.delta <= ALIGN[r];
  pin(u, p.pos);
  if (u.act === "idle") u.heading = turnTo(u.heading, p.heading, STEP * 8);
  if (!open) {
    closeBridge(b);
    cue(b, "wait", carouselPoint(h, RADII[r] - 1.65, .06));
    return;
  }
  b.x.to = after;
  b.x.toSeat = match.seat;
  const dest = arrival(b);
  transferBridge(b, p.pos, dest, "open");
  cue(b, "cross", dest);
  if (!b.x.open) tell(w, "open", dest);
  b.x.open = 1;
  if (!inside(u, h)) return;
  go(b, "transfer", HOP);
  transferBridge(b, p.pos, dest, "ride");
  tell(w, "transfer", dest);
}
function travel(w: World, b: Boss, u: Body): void {
  const from = saddle(b, b.x.ring, b.x.seat).pos, to = arrival(b);
  const f = clamp(b.t / b.dur, 0, 1), eased = f * f * (3 - 2 * f);
  pin(u, [mix(from[0], to[0], eased), 0, mix(from[2], to[2], eased)]);
  cue(b, "cross", to);
  transferBridge(b, from, to, "ride");
  if (f < 1) return;
  b.x.ring = b.x.to;
  b.x.seat = b.x.toSeat;
  b.x.rounds = b.x.ring;
  b.stage = Math.min(3, b.x.ring + 1);
  closeBridge(b);
  phases(b);
  tell(w, "land", to);
  if (b.x.ring === 3) {
    b.x.ridden = 0;
    set(get(b, "key"), "loose");
    cue(b, "key", get(b, "key").pos);
    go(b, "key");
  } else {
    cue(b, "wait", carouselPoint(angle(b, b.x.ring, b.x.seat), RADII[b.x.ring] - 1.65, .06));
    go(b, "ride");
  }
}
function board(w: World, b: Boss, u: Body, demo = false): void {
  const h = rimAngle(u.pos), r = flatDist(u.pos, C);
  const { seat, delta } = seatNear(b, h, 0);
  const eligible = delta <= .17 && r >= RADII[0] - .13 && r <= RADII[0] + 1.19;
  if (eligible) set(gate(b, 0, seat), "open");
  if (eligible && (inside(u, h) || demo)) {
    b.x.ring = 0;
    b.x.seat = seat;
    b.x.who = u.id;
    b.x.ridden = 1;
    b.x.mount = 0;
    b.x.fromX = u.pos[0];
    b.x.fromZ = u.pos[2];
    set(saddle(b, 0, seat), "ridden");
    tell(w, "board", saddle(b, 0, seat).pos);
    if (!demo) cue(b, "off", saddle(b, 0, seat).pos);
    return;
  }
  if (!demo && r < EDGE) pin(u, carouselPoint(h, Math.min(EDGE, r + .17), .12));
}
function mount(b: Boss, u: Body, demo = false): void {
  const p = saddle(b, 0, b.x.seat);
  b.x.mount = Math.min(1, b.x.mount + STEP / HOP);
  const f = b.x.mount * b.x.mount * (3 - 2 * b.x.mount);
  pin(u, [mix(b.x.fromX, p.pos[0], f), 0, mix(b.x.fromZ, p.pos[2], f)]);
  if (demo) u.heading = turnTo(u.heading, p.heading, STEP * 8);
  else if (b.x.mount === 1) go(b, "ride");
}

function lift(b: Boss): number {
  if (b.act === "transfer") {
    const f = clamp(b.t / b.dur, 0, 1);
    return mix(saddle(b, b.x.ring, b.x.seat).pos[1], arrival(b)[1], f) + Math.sin(Math.PI * f) * .23;
  }
  if (b.x.ring >= 0 && b.x.ring < 3) {
    const y = saddle(b, b.x.ring, b.x.seat).pos[1];
    return b.x.mount < 1 ? y * b.x.mount + Math.sin(Math.PI * b.x.mount) * .16 : y;
  }
  return .24;
}
function arrange(b: Boss): void {
  const rows = [0, 1, 2];
  b.parts = [
    ...rows.map((i) => part("ring" + i, [C[0], DECKS[i], C[2]], "turn", RADII[i])),
    ...rows.flatMap((i) => [0, 1, 2].map((j) => part("saddle" + i, [C[0], DECKS[i] + .46, C[2]], empty(i, j) ? "empty" : "busy", .64))),
    ...rows.flatMap((i) => [0, 1, 2].map((j) => part("gate" + i, [C[0], DECKS[i] + .08, C[2]], empty(i, j) ? "closed" : "off", 1.7))),
    part("entry", carouselPoint(SOUTH, RADII[0] + .09, .06), "ready"),
    part("hub", [C[0], .24, C[2]], "ready", HUB),
    part("hubgate", carouselPoint(SOUTH, HUB, .31), "closed", 1.7),
    part("key", [C[0], .46, KEY_Z], "fixed", .32),
    part("palace", C, "closed", 1.42),
    part("bridge", [C[0], .15, C[2]], "off"),
    part("guide", [C[0], .06, C[2]], "off"),
  ];
  phases(b);
}
function walkWithKey(w: World, input: Input): void {
  const u = active(w), length = hyp(input.move[0], input.move[1]);
  if (u.act === "turned" || u.act === "squashed" || u.act === "catchAndSlam") return;
  const moving = length >= HERO.deadZone;
  const x = moving ? input.move[0] / Math.max(1, length) : 0, y = moving ? input.move[1] / Math.max(1, length) : 0;
  const cos = Math.cos(input.camera), sin = Math.sin(input.camera);
  const wx = x * cos + y * sin, wz = x * sin - y * cos;
  walk(w, u, wx, wz, HERO.speed * .76, moving ? HERO.accel : HERO.brake);
  if (moving) {
    u.heading = turnTo(u.heading, headingOf(wx, wz), STEP * HERO.turn);
    if (u.act !== "move") setAct(u, "move");
  } else if (u.act === "move") setAct(u, "idle");
}
function pullKey(w: World, b: Boss, u: Body): void {
  const key = get(b, "key");
  if (!w.held.grab || u.id !== b.x.keyWho || u.act === "turned" || u.act === "squashed" || Math.abs(u.pos[0] - C[0]) > 1.35) {
    set(key, "loose");
    cue(b, "key", key.pos);
    return;
  }
  b.x.key = clamp(b.x.key + Math.max(0, u.pos[2] - b.x.lastZ) / PULL, 0, 1);
  b.x.lastZ = u.pos[2];
  key.pos[2] = KEY_Z + b.x.key * PULL;
  if (b.x.key < 1) return;
  set(key, "turn");
  set(get(b, "palace"), "opening");
  set(get(b, "guide"), "off");
  go(b, "spring", 1.27);
  tell(w, "spring");
}
const solid = makeBulk(0, .87), bulks = [solid];

export const merry: BossRules = {
  intro: 5.6,
  progress: ["board", "open", "transfer", "land", "key", "spring", "full"],
  create(w, stage) {
    const b: Boss = {
      id: "merry", pos: at(C), vel: [0, 0, 0], heading: SOUTH, stage, act: "enter", t: 0, dur: 1.13, size: 1, solid: 0,
      x: { phase0: SOUTH - .72, phase1: .33 + w.rnd() * .36, phase2: -1.16 + w.rnd() * .4,
        ring: -1, who: 0, seat: -1, to: -1, toSeat: -1, open: 0, ridden: 0, rounds: stage - 1, key: 0, palace: 0, demo: 0, mount: 0, readyAt: 0 },
    };
    arrange(b);
    return b;
  },
  begin(w) {
    const b = boss(w), hero = active(w);
    b.x.demo = 0;
    b.x.ring = b.stage === 1 ? -1 : b.stage - 1;
    b.x.seat = FIRST[b.x.ring] ?? -1;
    b.x.who = hero.id;
    b.x.ridden = b.x.ring >= 0 ? 1 : 0;
    b.x.mount = b.x.ridden;
    b.x.readyAt = w.state.time + .28;
    closeBridge(b);
    phases(b);
    if (b.x.ring < 0) {
      go(b, "board");
      cue(b, "board", get(b, "entry").pos);
    } else {
      go(b, "ride");
      pin(hero, saddle(b, b.x.ring, b.x.seat).pos);
      cue(b, "wait", carouselPoint(angle(b, b.x.ring, b.x.seat), RADII[b.x.ring] - 1.65, .06));
    }
  },
  across(w) {
    const b = boss(w);
    if (w.state.phase !== "bossIntro" || w.state.brief) return null;
    return b.x.ring === 0 ? saddle(b, 0, b.x.seat).pos : get(b, "entry").pos;
  },
  controls: {
    active: (w) => w.state.phase === "boss" && boss(w).act === "key" && get(boss(w), "key").act === "held",
    input: walkWithKey,
    buttons(w) { w.state.grabs = "grab"; },
    floor(w, u) {
      const b = boss(w);
      if ((rail(b) || (b.act === "board" && b.x.ring === 0)) && u.id === w.state.active) return lift(b);
      if (w.state.phase === "bossIntro" && b.x.demo && b.x.ring === 0 && u.id === b.x.who) return lift(b);
      return b.act === "key" && flatDist(u.pos, C) < HUB ? .24 : 0;
    },
  },
  action: { active: (w) => w.state.phase === "boss" && !LIMP.has(boss(w).act), marked: () => null, press() {}, button: "none" },
  step(w) {
    const b = boss(w), s = w.state;
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    for (let ring = 0; ring < 3; ring++) b.x["phase" + ring] = wrap(phase(b, ring) + SPEEDS[ring] * STEP);
    phases(b);
    if (s.phase === "bossIntro") {
      const mate = partnerOf(w);
      if (w.state.brief || !mate) return;
      b.x.demo = 1;
      if (b.x.ring < 0) board(w, b, mate, true);
      else mount(b, mate, true);
      return;
    }
    if (s.phase !== "boss") return;
    const hero = active(w);
    if ((rail(b) || (b.act === "board" && b.x.ring === 0)) && b.x.who !== hero.id) {
      const former = w.byId.get(b.x.who);
      if (former && former.act !== "turned") former.pos = at(hero.pos);
      b.x.who = hero.id;
    }
    if (b.act === "board") {
      if (b.x.ring === 0) mount(b, hero);
      else board(w, b, hero);
    } else if (b.act === "ride") {
      if (s.time >= b.x.readyAt) ride(w, b, hero);
      else pin(hero, saddle(b, b.x.ring, b.x.seat).pos);
    } else if (b.act === "transfer") travel(w, b, hero);
    else if (b.act === "key" && get(b, "key").act === "held") pullKey(w, b, hero);
    else if (b.act === "spring") {
      const f = clamp(b.t / b.dur, 0, 1);
      b.x.palace = clamp((f - .12) * 1.75, 0, 1);
      get(b, "key").heading = SOUTH + clamp(f * 2.7, 0, 1) * Math.PI * 1.5;
      b.pos[1] = Math.sin(f * Math.PI) * .92;
      b.pos[2] = C[2] - 1.84 * f;
      b.heading = turnTo(b.heading, headingOf(hero.pos[0] - b.pos[0], hero.pos[2] - b.pos[2]), STEP * 9);
      if (f >= 1) {
        set(get(b, "key"), "turned");
        set(get(b, "palace"), "open");
        go(b, "dizzy", 18 + w.tune.dizzyMore);
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
    } else if (b.act === "carried") b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
    else if (b.act === "jailed" && b.t >= b.dur) win(w);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (b.act !== "dizzy") return [];
    solid.x = b.pos[0];
    solid.z = b.pos[2];
    return bulks;
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) <= reach) return BOSS;
    const p = get(b, "key");
    return b.act === "key" && p.act === "loose" && hyp(x - p.pos[0], z - p.pos[2]) <= Math.min(1.92, reach) ? keyId(b) : null;
  },
  posOf(w, id) { return id === BOSS ? boss(w).pos : get(boss(w), "key").pos; },
  pull(w, id) {
    const b = boss(w), key = get(b, "key");
    if (b.act !== "key" || key.act !== "loose" || id !== keyId(b)) return false;
    const hero = active(w);
    b.x.keyWho = hero.id;
    b.x.lastZ = hero.pos[2];
    set(key, "held");
    cue(b, "pull", [C[0], .06, KEY_Z + PULL + .72]);
    tell(w, "key", key.pos);
    return true;
  },
  turn(w, _id, heading) { boss(w).heading = heading; },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    const b = boss(w);
    b.size = 1;
    b.pos[1] = 0;
    go(b, "dizzy", 18 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), p = get(b, "guide");
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    return p.act === "off" ? null : { hint: "merry-" + p.act, at: p.pos, first: true };
  },
};
