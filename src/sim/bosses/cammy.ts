import { STEP, type Boss, type Hint, type Input, type V3 } from "../../contract.ts";
import { gotOn, aidX, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { headingOf, hyp, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const LAMPS: V3[][] = [
  [[-3.8, 0, 4.8], [3.8, 0, 4.8]],
  [[-6.2, 0, 3.9], [0, 0, 6], [6.2, 0, 3.9]],
  [[-7.4, 0, 3.8], [-3, 0, 6.65], [3, 0, 6.65], [7.4, 0, 3.8]],
];
const PANEL: V3 = [0, 0, -9.25];
const Z = -5.2, SWEEP = .65, PAD_R = 1.68, SHADOW_R = 1.45;
// Stretch the floor projection in depth so Cammy does not cover her bow.
const SHADOW_WIDTH = .13, SHADOW_DEPTH = .35, PIN_TIME = .29;
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const WALKABLE = new Set(["idle", "move", "cheer", "swapIn"]);
const HINT: Record<string, Hint> = { lamp: "cammy-lamp", second: "cammy-second", shadow: "cammy-shadow" };
const boss = (w: World) => w.state.boss!;
const make = (id: string, pos: V3, act: string, heading = 0): Part => ({ id, pos: at(pos), act, heading, t: 0, dur: 0 });
const lights = (b: Boss) => b.parts!.slice(0, b.stage + 1);
const panel = (b: Boss) => b.parts!.at(-4)!;
const shadow = (b: Boss, i: number) => b.parts!.at(i - 3)!;
const guide = (b: Boss) => b.parts!.at(-1)!;
const fit = (u: Body) => isFit(u) && WALKABLE.has(u.act) && u.carries === undefined;
const yaw = (from: V3, to: V3) => headingOf(to[0] - from[0], to[2] - from[2]);
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function mark(p: Part | Boss, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}
function reset(w: World, b: Boss, demo = false): void {
  const choices = LAMPS[b.stage - 1], seed = Math.abs(w.state.setup.seed);
  const pigment = demo ? 1 : (seed + b.stage - 1) % choices.length;
  const home = demo ? -.7 : (pigment - (choices.length - 1) * .5) * 2.35;
  Object.assign(b.x, {
    demo: Number(demo), actor: active(w).id, pigment, home, lights: 0, vis: .08,
    revealed: 0, needed: b.stage === 3 ? 2 : 1, pins: b.stage - 1,
    dwell: 0, pad: 0, onShadow: 0, armed: 0, motion: 0,
  });
  b.pos = [home, 0, Z];
  b.heading = Math.PI;
  b.parts = [
    ...choices.map((p, i) => make("lamp" + i, p, "ready", yaw(p, b.pos) + (i % 2 ? .73 : -.73))),
    make("panel", PANEL, "blank"),
    make("shadow0", PANEL, "off"),
    make("shadow1", PANEL, "off"),
    make("guide", choices.find((_, i) => i !== pigment)!, "lamp"),
  ];
  mark(b, "hide");
}

function onPad(w: World, b: Boss, u: Body): void {
  if (b.x.revealed || !fit(u)) return;
  const lamps = lights(b);
  const station = lamps.findIndex(p => flatDist(u.pos, p.pos) <= PAD_R);
  if (station < 0) {
    b.x.pad = 0;
    b.x.dwell = 0;
    return;
  }
  if (b.x.pad !== station + 1) {
    b.x.pad = station + 1;
    b.x.dwell = 0;
  }
  b.x.dwell += STEP;
  if (b.x.dwell < .12 || b.x.dwell >= .12 + STEP) return;
  const p = lamps[station];
  if (p.act !== "ready") return;
  if (station === b.x.pigment) {
    mark(p, "blend", .78);
    tell(w, "blend", p.pos);
    return;
  }
  if (lamps.filter(q => q.act === "lit" || q.act === "sweep").length >= b.x.needed) return;
  mark(p, "sweep", SWEEP);
  mark(b, "seek");
  tell(w, "lamp", p.pos);
  if (!b.x.demo) gotOn(b);
}

export function cammyProjection(from: V3, behind: V3): V3 {
  return [behind[0] + (behind[0] - from[0]) * SHADOW_WIDTH, 0, behind[2] + (behind[2] - from[2]) * SHADOW_DEPTH];
}
function lanterns(w: World, b: Boss, u: Body): void {
  const lamps = lights(b);
  b.x.lights = 0;
  for (const [i, light] of lamps.entries()) {
    const toHer = yaw(light.pos, b.pos);
    if (light.act === "sweep" || light.act === "lit" || light.act === "blend") {
      light.heading = turnTo(light.heading, toHer, STEP * 3.85);
    }
    if (light.act === "sweep" && light.t >= light.dur && Math.abs(wrap(light.heading - toHer)) < .05) mark(light, "lit");
    if (light.act === "blend" && light.t >= light.dur) mark(light, "ready");
    if (light.act === "lit") b.x.lights |= 1 << i;
  }

  const showing = lamps.filter(p => p.act === "lit");
  for (let i = 0; i < 2; i++) {
    const p = shadow(b, i), source = showing[i];
    if (!source) {
      mark(p, "off");
      continue;
    }
    p.pos = cammyProjection(source.pos, b.pos);
    p.heading = yaw(source.pos, p.pos);
    mark(p, "show");
  }
  const enough = showing.length >= b.x.needed;
  if (!b.x.revealed && enough) {
    b.x.revealed = 1;
    b.x.armed = Number(!inShadows(b, u));
    mark(b, "reveal");
    mark(panel(b), "show");
    tell(w, b.x.needed === 2 ? "double" : "reveal", shadowCenter(b));
  }
  const shade = enough ? 1 : showing.length ? .61 : lamps.some(p => p.act === "blend") ? .22 : .08;
  b.x.vis += (shade - b.x.vis) * .13;
}

function shadowCenter(b: Boss): V3 {
  if (b.x.needed === 1) return at(shadow(b, 0).pos);
  const a = shadow(b, 0).pos, c = shadow(b, 1).pos;
  return [(a[0] + c[0]) * .5, 0, (a[2] + c[2]) * .5];
}
function inShadows(b: Boss, u: Body): boolean {
  for (let i = 0; i < b.x.needed; i++) if (flatDist(shadow(b, i).pos, u.pos) > SHADOW_R) return false;
  return true;
}
function pin(w: World, b: Boss, u: Body): void {
  if (!b.x.revealed) return;
  if (!inShadows(b, u)) {
    b.x.armed = 1;
    b.x.onShadow = 0;
    return;
  }
  if (!fit(u) || !b.x.armed) return;
  b.x.onShadow += STEP;
  if (b.x.onShadow < PIN_TIME) return;
  for (let i = 0; i < b.x.needed; i++) mark(shadow(b, i), "pin", 1.09);
  mark(panel(b), "pin", 1.09);
  mark(guide(b), "off");
  mark(b, "pin", 1.09);
  tell(w, "pin", shadowCenter(b));
  if (!b.x.demo) {
    b.x.pins = b.stage;
    gotOn(b);
    calmDown(w);
  }
}
function changeLeaf(b: Boss): void {
  if (b.stage < 2 || b.x.revealed || b.x.demo) return;
  b.x.motion += STEP * (b.x.lights ? .25 : .58);
  const x = b.x.home * .67 + Math.sin(b.x.motion + b.x.pigment * .99) * (b.stage === 2 ? 2.21 : 3.88);
  const side = Math.cos(b.x.motion + b.x.pigment * .99);
  b.pos[0] = x;
  b.heading = Math.PI + .33 * side;
}
function cue(b: Boss, u: Body): void {
  const g = guide(b);
  if (b.act === "pin" || DONE.has(b.act)) return mark(g, "off");
  if (b.x.revealed) {
    g.pos = shadowCenter(b);
    return mark(g, "shadow");
  }
  const lamps = lights(b);
  let nearest: Part | undefined;
  for (const [i, p] of lamps.entries()) {
    if (i === b.x.pigment || p.act !== "ready") continue;
    if (!nearest || flatDist(p.pos, u.pos) < flatDist(nearest.pos, u.pos)) nearest = p;
  }
  if (!nearest || lamps.some(p => p.act === "sweep")) return mark(g, "off");
  g.pos = at(nearest.pos);
  mark(g, b.x.lights ? "second" : "lamp");
}
function turnAndWalk(w: World, u: Body, input: Input): void {
  const [x, z] = input.move, n = hyp(x, z), moving = fit(u) && n > HERO.deadZone;
  const denom = moving ? Math.max(1, n) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / denom, vz = (x * s - z * c) / denom;
  walk(w, u, vx, vz, HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!fit(u)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(vx, vz), STEP * HERO.turn);
  const action = moving ? "move" : "idle";
  if (u.act !== action) setAct(u, action);
}
function move(w: World, b: Boss, u: Body): void {
  changeLeaf(b);
  onPad(w, b, u);
  lanterns(w, b, u);
  pin(w, b, u);
  cue(b, u);
}

export const cammy: BossRules = {
  intro: 7.05,
  progress: ["lamp", "reveal", "double", "pin"],
  create(w, stage) {
    const b: Boss = { id: "cammy", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, size: 1, solid: 0, act: "hide", t: 0, dur: 0, x: aidX() };
    reset(w, b, stage === 1 && !w.state.brief && w.state.phase === "bossIntro");
    mark(b, "enter", .66);
    return b;
  },
  begin(w) {
    reset(w, boss(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && (w.state.phase === "boss" || w.state.phase === "bossIntro") && !DONE.has(boss(w).act);
    },
    input(w, input, _attack, swap) {
      if (w.state.phase !== "boss") return;
      if (swap || input.pick != null) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && fit(u)) play(w, u);
      }
      turnAndWalk(w, active(w), input);
    },
    buttons() {},
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (.49 - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (DONE.has(b.act) || w.state.phase === "lost") return;
    if (b.act === "pin") {
      if (b.x.demo || b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        reset(w, b);
      } else {
        mark(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
      return;
    }
    if (w.state.phase === "bossIntro") {
      const mate = teacherOf(w);
      if (!mate || b.stage !== 1 || w.state.brief) return;
      if (b.act === "enter") {
        if (b.t < b.dur) return;
        if (!b.x.demo) reset(w, b, true);
        mark(b, "hide");
        tell(w, "teach", guide(b).pos);
      }
      b.x.actor = mate.id;
      move(w, b, mate);
      return;
    }
    if (b.act === "enter" && b.t < b.dur) return;
    if (b.act === "enter") mark(b, "hide");
    b.x.actor = active(w).id;
    stepAid(w, b);
    move(w, b, active(w));
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, h) {
    boss(w).heading = h;
  },
  across(w, u) {
    const b = boss(w);
    if (w.state.phase !== "bossIntro" || b.stage !== 1 || w.state.brief) return null;
    return guide(b).act === "off" ? u.pos : guide(b).pos;
  },
  show(w) {
    const b = boss(w), g = guide(b);
    return DONE.has(b.act) ? [b.pos] : [b.pos, ...(g.act === "off" ? [] : [g.pos])];
  },
  carried(w) {
    mark(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = .49;
    mark(boss(w), "flying");
  },
  plopped(w) {
    mark(boss(w), "dizzy");
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    mark(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), g = guide(b);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    return !b.x.demo && !DONE.has(b.act) && HINT[g.act] ? { hint: HINT[g.act], at: g.pos, first: true } : null;
  },
};
