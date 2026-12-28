/** Carry stamped flasks, hold a real pour, then match the two shapes on Gloop's door. */
import { STEP, type Boss, type TrailDot as Part, type V3 } from "../../contract.ts";
import { clamp, dirX, dirZ, headingOf, hyp, mix, turnTo } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

export const GLOOP_FLASKS: V3[] = [[-5.9, .68, 5.3], [0, .68, 7.4], [5.9, .68, 5.3]];
export const GLOOP_MIXER: V3 = [0, 0, 1.35];
export const GLOOP_PORT: V3 = [0, .06, 3.48];
export const GLOOP_DOORS: V3[] = [[-5.9, 0, -5.15], [0, 0, -7.2], [5.9, 0, -5.15]];
export const GLOOP_RECIPES = [3, 6, 5];
const BASE: V3 = [0, 0, -9.1], SMALL = .50;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const part = (id: string, pos: V3, act: string, dur = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading: 0 });
const boss = (w: World) => w.state.boss!;
const get = (b: Boss, id: string) => b.parts!.find((p) => p.id === id)!;
const flask = (b: Boss, i: number) => b.parts![i];
const door = (b: Boss, i: number) => b.parts![5 + i];
const bit = (i: number) => 1 << i;
const ident = (b: Boss, id: string) => -2 - b.parts!.indexOf(get(b, id));
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const set = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, stage: boss(w).stage, pos: at(pos) });

function arrange(b: Boss): void {
  b.parts = [
    ...GLOOP_FLASKS.map((p, i) => part("flask" + i, p, "stock")),
    part("mixer", GLOOP_MIXER, "ready", 1.27),
    part("mix", [0, .72, GLOOP_MIXER[2]], "off"),
    ...GLOOP_DOORS.map((p, i) => part("door" + i, p, "wait", 3.24)),
    ...GLOOP_FLASKS.flatMap((_p, i) => [.106, .138, .119].map((r) => part("drop" + i, GLOOP_MIXER, "off", r))),
    part("guide", [0, .06, 3.5], "off"),
  ];
}
function hideDrops(b: Boss): void {
  for (let i = 8; i < 17; i++) {
    const p = b.parts![i];
    p.pos[0] = GLOOP_MIXER[0];
    p.pos[1] = GLOOP_MIXER[1];
    p.pos[2] = GLOOP_MIXER[2];
    set(p, "off");
  }
}
function reset(b: Boss): void {
  b.x.held = b.x.mix = -1;
  b.x.pour = b.x.mask = b.x.refund = b.x.knocked = 0;
  b.x.knock = -1;
  hideDrops(b);
  for (let i = 0; i < 3; i++) {
    const p = flask(b, i);
    p.pos = at(GLOOP_FLASKS[i]);
    p.heading = 0;
    p.dur = 0;
    set(p, "stock");
    b.x["fill" + i] = 1;
  }
  const m = get(b, "mix");
  m.pos = [0, .72, GLOOP_MIXER[2]];
  m.dur = 0;
  set(m, "off");
  go(b, "mix");
}
function selectDoor(b: Boss): void {
  b.x.door = b.stage - 1;
  for (let i = 0; i < 3; i++) {
    const p = door(b, i), opened = !!(b.x.eyes & bit(i));
    set(p, opened ? "open" : i === b.x.door ? "lock" : "wait");
    if (opened) p.t = Math.max(1, p.t);
  }
}
function cue(b: Boss, act: string, pos: V3): void {
  const p = get(b, "guide");
  p.pos[0] = pos[0];
  p.pos[2] = pos[2];
  set(p, act);
}
function nextFlask(b: Boss, pos: V3): Part | null {
  const needs = GLOOP_RECIPES[b.x.door];
  let best = Infinity, picked: Part | null = null;
  for (let i = 0; i < 3; i++) {
    const p = flask(b, i);
    const score = flatDist(p.pos, pos) + ((needs & bit(i)) ? 0 : 30);
    if ((p.act !== "stock" && p.act !== "spill") || score >= best) continue;
    picked = p;
    best = score;
  }
  return picked;
}
function guide(b: Boss, pos: V3): void {
  if (b.act === "pour") cue(b, "hold", GLOOP_PORT);
  else if (b.act === "mix" && b.x.held >= 0) cue(b, "pour", GLOOP_PORT);
  else if (b.act === "mix") {
    const p = nextFlask(b, pos);
    if (p) cue(b, "take", p.pos);
    else set(get(b, "guide"), "off");
  } else if (b.act === "spill" && b.x.refund) cue(b, "recover", GLOOP_PORT);
  else set(get(b, "guide"), "off");
}
function held(b: Boss, leader: Body): void {
  if (b.x.held < 0) return;
  const p = flask(b, b.x.held);
  p.pos[0] = leader.pos[0] + dirX(leader.heading) * .63;
  p.pos[1] = leader.pos[1] + .53;
  p.pos[2] = leader.pos[2] + dirZ(leader.heading) * .63;
  p.heading = 0;
}
function mixture(b: Boss): void {
  const p = get(b, "mix"), mask = b.x.mask;
  const measure = ((mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) + b.x.pour) / 2;
  p.dur = Math.min(1, measure);
  p.pos[1] = .47 + .26 * p.dur;
  set(p, measure > .005 ? "fill" : "off");
}
function droplets(b: Boss, i: number, from: V3, to: V3, act: string, f: number): void {
  for (let j = 0; j < 3; j++) {
    const p = b.parts![8 + i * 3 + j], t = (f + j * .29) % 1;
    p.pos[0] = mix(from[0], to[0], t);
    p.pos[1] = mix(from[1], to[1], t) + Math.sin(t * Math.PI) * (act === "return" ? .46 : .13);
    p.pos[2] = mix(from[2], to[2], t);
    set(p, act);
  }
}
function pickup(w: World, b: Boss, i: number, leader: Body): void {
  b.x.held = i;
  set(flask(b, i), "held");
  flask(b, i).dur = 0;
  tell(w, "take", flask(b, i).pos);
  held(b, leader);
}
function tip(w: World, b: Boss): void {
  const p = flask(b, b.x.held);
  b.x.fromX = p.pos[0];
  b.x.fromY = p.pos[1];
  b.x.fromZ = p.pos[2];
  set(p, "pour");
  go(b, "pour");
  tell(w, "pour", GLOOP_MIXER);
}
function knock(w: World, b: Boss): boolean {
  if (b.stage !== 2 || b.x.knocked) return false;
  const needed = GLOOP_RECIPES[b.x.door] & ~b.x.mask;
  if (needed !== 1 && needed !== 2 && needed !== 4) return false;
  b.x.knock = needed === 1 ? 0 : needed === 2 ? 1 : 2;
  b.x.knocked = 1;
  go(b, "spill", .84);
  tell(w, "warn", flask(b, b.x.knock).pos);
  return true;
}
function pour(w: World, b: Boss, demo = false): void {
  const i = b.x.held, p = flask(b, i);
  if (!demo && !w.held.grab) {
    hideDrops(b);
    p.dur = 0;
    set(p, "held");
    go(b, "mix");
    return;
  }
  const f = clamp(b.t / .225, 0, 1), eased = f * f * (3 - 2 * f);
  p.pos[0] = mix(b.x.fromX, (i - 1) * .27, eased);
  p.pos[1] = mix(b.x.fromY, 1.63, eased) + Math.sin(Math.PI * f) * .18;
  p.pos[2] = mix(b.x.fromZ, GLOOP_MIXER[2] + 1.40, eased);
  p.heading = -Math.PI / 2;
  p.dur = -1.53 * eased;
  if (f < .76) return;
  b.x.pour = Math.min(1, b.x.pour + STEP * 1.67);
  b.x["fill" + i] = 1 - b.x.pour;
  const lip: V3 = [p.pos[0], p.pos[1] + Math.cos(p.dur) * 1.15, p.pos[2] + Math.sin(p.dur) * 1.15];
  droplets(b, i, lip, [p.pos[0] * .34, .76, GLOOP_MIXER[2]], "pour", b.t * 3.7);
  mixture(b);
  if (b.x.pour < 1) return;
  hideDrops(b);
  p.pos = at(GLOOP_FLASKS[i]);
  p.dur = 0;
  p.heading = 0;
  set(p, "empty");
  b.x.mask |= bit(i);
  b.x.pour = 0;
  b.x.held = -1;
  mixture(b);
  tell(w, "drop", GLOOP_MIXER);
  b.x.mix = GLOOP_RECIPES.indexOf(b.x.mask);
  if (b.x.mix >= 0) {
    set(get(b, "mix"), "ready");
    go(b, "blend", .49);
    tell(w, "mix", GLOOP_MIXER);
  } else if (demo || !knock(w, b)) go(b, "mix");
}
function spill(w: World, b: Boss): void {
  const f = clamp(b.t / b.dur, 0, 1);
  if (b.x.refund) {
    const m = get(b, "mix");
    m.dur = 1 - f;
    for (let i = 0; i < 3; i++) if (b.x.mask & bit(i)) droplets(b, i, m.pos, flask(b, i).pos, "return", b.t * 3.4);
    if (f >= 1) {
      const knocked = b.x.knocked;
      reset(b);
      b.x.knocked = knocked;
      tell(w, "return", GLOOP_MIXER);
    }
    return;
  }
  const i = b.x.knock, p = flask(b, i), home = GLOOP_FLASKS[i];
  const n = clamp((f - .26) / .74, 0, 1);
  if (n > 0 && p.act !== "spill") {
    set(p, "spill");
    tell(w, "spill", p.pos);
  }
  p.pos[0] = home[0] + (i === 2 ? 1 : -1) * n * 1.11;
  p.pos[1] = home[1] - .11 * n + Math.sin(n * Math.PI) * .20;
  p.pos[2] = home[2] + .88 * n;
  p.dur = .74 * n;
  if (f >= 1) go(b, "mix");
}
function blend(w: World, b: Boss): void {
  if (b.t < b.dur) return;
  if (b.x.mix === b.x.door) {
    set(get(b, "mix"), "send");
    go(b, "send", .81);
  } else {
    b.x.refund = 1;
    set(get(b, "mix"), "return");
    go(b, "spill", 1.18);
    tell(w, "wrong", GLOOP_MIXER);
  }
}
function send(w: World, b: Boss): void {
  const p = get(b, "mix"), d = door(b, b.x.door);
  const f = clamp(b.t / b.dur, 0, 1);
  p.pos[0] = mix(GLOOP_MIXER[0], d.pos[0], f);
  p.pos[1] = mix(.73, 1.75, f) + Math.sin(f * Math.PI) * .89;
  p.pos[2] = mix(GLOOP_MIXER[2], d.pos[2] + .78, f);
  if (f < 1) return;
  set(p, "off");
  set(d, "open");
  b.x.eyes |= bit(b.x.door);
  b.x.rounds = b.stage;
  b.x.openX = b.pos[0];
  b.x.openZ = b.pos[2];
  go(b, "open", .96);
  tell(w, "door", d.pos);
  tell(w, "eye", d.pos);
}
function opening(w: World, b: Boss): void {
  const d = door(b, b.x.door), f = clamp(b.t / b.dur, 0, 1);
  b.pos[0] = mix(b.x.openX, d.pos[0], f);
  b.pos[1] = Math.sin(f * Math.PI) * .26;
  b.pos[2] = mix(b.x.openZ, d.pos[2] + .31, f);
  b.heading = Math.PI;
  if (f < 1) return;
  if (b.stage === 3) {
    go(b, "burst", 1.06);
    tell(w, "burst");
  } else {
    b.stage++;
    reset(b);
    selectDoor(b);
  }
}

const bowl = makeBulk(0, 1.27), locks = Array.from({ length: 3 }, () => makeBulk(1.61, .35));
const bulks = [bowl];

export const gloop: BossRules = {
  intro: 5.65,
  progress: ["take", "pour", "drop", "mix", "door", "eye", "full"],
  create(_w, stage) {
    const b: Boss = {
      id: "gloop", pos: at(BASE), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 1.12, size: 1, solid: 0,
      x: { eyes: (1 << (stage - 1)) - 1, rounds: stage - 1, door: stage - 1, held: -1, mix: -1, demo: 0 },
    };
    arrange(b);
    reset(b);
    selectDoor(b);
    go(b, "enter", 1.12);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    reset(b);
    selectDoor(b);
    guide(b, active(w).pos);
  },
  across(w) {
    const b = boss(w);
    if (w.state.phase !== "bossIntro" || w.state.brief || b.stage !== 1) return null;
    return b.x.demo === 0 ? flask(b, 0).pos : GLOOP_PORT;
  },
  controls: {
    active: (w) => w.state.phase === "boss" && boss(w).act === "pour",
    input() {},
    buttons(w) { w.state.grabs = "grab"; },
  },
  action: { active: (w) => w.state.phase === "boss" && !LIMP.has(boss(w).act), marked: () => null, press() {}, button: "none" },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (w.state.phase === "bossIntro") {
      const mate = partnerOf(w);
      if (w.state.brief || !mate || b.stage !== 1) return;
      if (b.x.demo === 0 && flatDist(mate.pos, flask(b, 0).pos) <= 1.35) {
        b.x.demo = 1;
        pickup(w, b, 0, mate);
      }
      if (b.x.demo === 1) {
        held(b, mate);
        if (flatDist(mate.pos, GLOOP_PORT) < 1.07) {
          b.x.demo = 2;
          tip(w, b);
        }
      }
      if (b.act === "pour") pour(w, b, true);
      return;
    }
    if (w.state.phase !== "boss") return;
    const a = active(w);
    if (b.act === "mix") held(b, a);
    else if (b.act === "pour") pour(w, b);
    else if (b.act === "blend") blend(w, b);
    else if (b.act === "spill") spill(w, b);
    else if (b.act === "send") send(w, b);
    else if (b.act === "open") opening(w, b);
    else if (b.act === "burst") {
      const f = clamp(b.t / b.dur, 0, 1);
      b.pos[1] = Math.sin(Math.PI * f) * .82;
      b.pos[2] = GLOOP_DOORS[2][2] + .31 + f * 1.64;
      b.heading = turnTo(b.heading, headingOf(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]), STEP * 7);
      if (f >= 1) {
        go(b, "dizzy", 18 + w.tune.dizzyMore);
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
    } else if (b.act === "carried") b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
    else if (b.act === "jailed" && b.t >= b.dur) win(w);
    guide(b, a.pos);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (LIMP.has(b.act)) return [];
    bowl.x = GLOOP_MIXER[0];
    bowl.z = GLOOP_MIXER[2];
    bulks.length = 1;
    for (let i = 0; i < 3; i++) {
      if (door(b, i).act === "open") continue;
      const p = locks[i], d = GLOOP_DOORS[i];
      p.x = d[0];
      p.z = d[2];
      bulks.push(p);
    }
    return bulks;
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) <= reach) return BOSS;
    if (b.act !== "mix") return null;
    if (b.x.held >= 0) {
      return hyp(x - GLOOP_PORT[0], z - GLOOP_PORT[2]) <= Math.min(1.54, reach) ? ident(b, "mixer") : null;
    }
    let near = Math.min(1.63, reach), found: number | null = null;
    for (let i = 0; i < 3; i++) {
      const p = flask(b, i), d = hyp(x - p.pos[0], z - p.pos[2]);
      if ((p.act !== "stock" && p.act !== "spill") || d > near) continue;
      near = d;
      found = -2 - i;
    }
    return found;
  },
  posOf(w, id) {
    const b = boss(w);
    if (id === BOSS) return b.pos;
    const p = b.parts![-2 - id];
    return p?.id === "mixer" ? GLOOP_PORT : p?.pos ?? b.pos;
  },
  pull(w, id) {
    const b = boss(w);
    if (b.act !== "mix") return false;
    if (b.x.held >= 0 && id === ident(b, "mixer")) {
      tip(w, b);
      return true;
    }
    const i = -2 - id;
    if (b.x.held >= 0 || i < 0 || i > 2) return false;
    const p = flask(b, i);
    if (p.act !== "stock" && p.act !== "spill") return false;
    pickup(w, b, i, active(w));
    return true;
  },
  turn(w, _id, heading) { boss(w).heading = heading; },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    go(boss(w), "dizzy", 18 + w.tune.dizzyMore);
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
    return p.act === "off" ? null : { hint: "gloop-" + p.act, at: p.pos, first: true };
  },
};
