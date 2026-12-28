/** Carry an egg across the stones, shelter from a gust, and roll it gently to Rusty. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { clamp, dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
type Trail = { egg: V3; stones: readonly V3[]; after: number; shelter: V3 };
const NONE: V3 = [0, 0, 0];
const TRAILS: readonly Trail[] = [
  { egg: [-4.73, .31, 7.63], stones: [[-3.72, 0, 4.72], [-1.86, 0, 1.92], [-.22, 0, -1.26]], after: 0, shelter: NONE },
  { egg: [5.18, .31, 7.72], stones: [[4.36, 0, 4.88], [2.63, 0, 2.66], [.87, 0, .36], [.31, 0, -2.12]],
    after: 1, shelter: [4.46, 0, 3.29] },
  { egg: [-5.49, .31, 7.79], stones: [[-5.02, 0, 4.99], [-3.02, 0, 2.60], [-.28, 0, .62], [.69, 0, -2.22]],
    after: 2, shelter: [-2.09, 0, 1.48] },
];
const BOT: V3 = [0, 0, -6.70];
const TRAY_Y = .51, NEST_Y = .97, TRAY_Z = 1.025, EGG_Y = .31, R = 1.10, COVER = 1.48, TAKE = 1.40;
const WAIT = .98, BLOW = 1.10, SLIP = .60, BOW = .83, ROLL = .66, SMALL = .49;
const SAFE = .38;
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["idle", "move", "cheer", "swapIn"]);
const boss = (w: World) => w.state.boss!;
const trail = (b: Boss) => TRAILS[b.stage - 1];
const egg = (b: Boss) => b.parts![0];
const leaf = (b: Boss) => b.parts![1];
const roof = (b: Boss) => b.parts![2];
const rim = (b: Boss) => b.parts![3];
const guide = (b: Boss) => b.parts![4];
const wind = (b: Boss) => b.parts![5];
const stone = (b: Boss, i: number) => b.parts![6 + i];
const ready = (u: Body) => isFit(u) && FREE.has(u.act) && u.carries === undefined;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function part(id: string, pos: V3, act = "ready", heading = 0): Part {
  return { id, pos: at(pos), heading, act, t: 0, dur: 0 };
}

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act || p.dur !== dur) Object.assign(p, { act, t: 0, dur });
}

function front(b: Boss, reach: number, y = 0): V3 {
  return [b.pos[0] + reach * dirX(b.heading), b.pos[1] + y, b.pos[2] + reach * dirZ(b.heading)];
}

const offerAt = (b: Boss) => front(b, TRAY_Z + 1.19);
const trayAt = (b: Boss) => front(b, TRAY_Z, TRAY_Y);

function recovery(b: Boss): V3 {
  const a = trail(b), p = b.x.stone ? a.stones[b.x.stone - 1] : a.egg;
  const side = b.stage === 2 ? 1 : -1;
  return [p[0] + .73 * side, 0, p[2] + .45];
}

function reset(w: World, b: Boss): void {
  const a = trail(b);
  Object.assign(b.x, { demo: 0, actor: active(w).id, input: Number(w.held.grab), pressed: 0, carried: 0,
    saved: b.stage - 1, stone: 0, wet: 0, gust: 0, shield: 0, safe: Number(a.after === 0),
    exposed: 0, hatch: 0, fromX: 0, fromY: 0, fromZ: 0, slips: 0 });
  b.pos = at(BOT);
  b.size = 1;
  b.solid = 0;
  b.heading = Math.PI;
  b.parts = [
    part("egg", b.stage === 3 ? [a.egg[0] + .86, EGG_Y, a.egg[2] - 1.47] : a.egg, b.stage === 3 ? "roll" : "ready"),
    part("leaf", recovery(b)),
    part("leaf", a.shelter, a.after ? "ready" : "off"),
    part("tray", trayAt(b), "off", b.heading),
    part("guide", a.egg, "off"),
    part("wind", a.shelter, "off", b.stage === 2 ? Math.PI / 2 : -Math.PI / 2),
    ...a.stones.map(p => part("stone", p)),
  ];
  go(b, "seek");
  cues(b, active(w));
}

function moveHero(w: World, b: Boss, u: Body, input: Input): void {
  const [x, z] = input.move, d = hyp(x, z), moving = ready(u) && d > HERO.deadZone;
  const size = moving ? Math.max(1, d) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const wx = (x * c + z * s) / size, wz = (x * s - z * c) / size;
  const speed = b.x.carried ? 4.79 : HERO.speed;
  walk(w, u, wx, wz, speed, moving ? HERO.accel : HERO.brake);
  if (!ready(u)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(wx, wz), HERO.turn * STEP);
  const act = moving ? "move" : "idle";
  if (act !== u.act && (u.act === "move" || u.act === "idle" || (u.dur && u.t >= u.dur))) setAct(u, act);
}

const canLift = (b: Boss, u: Body) => b.act === "seek" && egg(b).act === "ready" && flatDist(u.pos, egg(b).pos) <= TAKE;
const inLeaf = (b: Boss, u: Body) => flatDist(u.pos, roof(b).pos) <= COVER;
const byTray = (b: Boss, u: Body) => flatDist(u.pos, offerAt(b)) <= 1.17;
const gentle = (b: Boss, u: Body) => byTray(b, u) && hyp(u.mind.vx, u.mind.vz) <= .92;

function windOff(b: Boss): void {
  b.x.gust = 0;
  b.x.exposed = 0;
  mark(wind(b), "off");
}

function shelter(w: World, b: Boss): void {
  b.x.shield = 0;
  b.x.exposed = 0;
  go(b, "shelter", WAIT + BLOW);
  mark(roof(b), "ready");
  mark(wind(b), "warn", WAIT);
  tell(w, "gust", roof(b).pos);
}

function lift(w: World, b: Boss): void {
  b.x.carried = 1;
  b.x.wet = 0;
  mark(egg(b), "held");
  mark(leaf(b), "ready");
  tell(w, "lift", egg(b).pos);
  if (!b.x.safe && b.x.stone >= trail(b).after) shelter(w, b);
  else go(b, "carry");
}

function cuePoint(b: Boss): V3 {
  if (b.act === "seek") return egg(b).pos;
  if (b.act === "shelter") return roof(b).pos;
  if (b.act === "carry" && b.x.stone < trail(b).stones.length) return stone(b, b.x.stone).pos;
  return offerAt(b);
}

function follow(b: Boss, u: Body): void {
  const dst = cuePoint(b), p = egg(b);
  const h = hyp(u.mind.vx, u.mind.vz) > .20 ? headingOf(u.mind.vx, u.mind.vz)
    : headingOf(dst[0] - u.pos[0], dst[2] - u.pos[2]);
  const swung = b.x.exposed * .28 * Math.sin(b.t * 15 + .3);
  p.pos = [u.pos[0] + dirX(h) * .34 + swung, .95 + .067 * Math.sin(p.t * 10.3), u.pos[2] + dirZ(h) * .34];
  p.heading = h;
}

function catchInLeaf(w: World, b: Boss): void {
  const [x, y, z] = egg(b).pos;
  const dst = b.act === "bow" || b.act === "offer" ? offerAt(b) : b.act === "shelter" ? roof(b).pos : recovery(b);
  const dx = dst[0] - x, dz = dst[2] - z, reach = Math.min(1, 2.46 / Math.max(.01, hyp(dx, dz)));
  leaf(b).pos = [x + dx * reach, 0, z + dz * reach];
  Object.assign(b.x, { carried: 0, wet: 0, fromX: x, fromY: y, fromZ: z, hatch: 0, slips: b.x.slips + 1 });
  windOff(b);
  mark(leaf(b), "catch");
  mark(egg(b), "slip", SLIP);
  go(b, "slip", SLIP);
  tell(w, "slip", leaf(b).pos);
}

function wet(b: Boss, u: Body): boolean {
  if (u.pos[2] < -3.66 || u.pos[2] > 5.84 || Math.abs(u.pos[0]) > 8.6) return false;
  if (flatDist(leaf(b).pos, u.pos) < 1.25 || roof(b).act !== "off" && inLeaf(b, u)) return false;
  return trail(b).stones.every(p => flatDist(p, u.pos) > R + .12);
}

function cross(w: World, b: Boss, u: Body): void {
  const a = trail(b);
  if (b.x.stone < a.stones.length) {
    const p = stone(b, b.x.stone);
    if (hyp(u.mind.vx, u.mind.vz) > .20 && flatDist(u.pos, p.pos) <= R) {
      mark(p, "crossed");
      b.x.stone++;
      leaf(b).pos = recovery(b);
      b.x.wet = 0;
      tell(w, "stone", p.pos);
      if (b.x.stone === a.after && !b.x.safe) return shelter(w, b);
    }
  }
  if (wet(b, u)) b.x.wet += STEP;
  else b.x.wet = Math.max(0, b.x.wet - 3.45 * STEP);
  if (b.x.wet >= .94) return catchInLeaf(w, b);
  if (b.x.stone >= a.stones.length && b.x.safe && byTray(b, u)) {
    go(b, "bow", BOW);
    tell(w, "bow", trayAt(b));
  }
}

function weather(w: World, b: Boss, u: Body): void {
  const covered = inLeaf(b, u);
  mark(roof(b), covered ? "safe" : "ready");
  if (b.t < WAIT) return;
  const k = clamp((b.t - WAIT) / BLOW, 0, 1);
  b.x.gust = Math.max(.12, Math.sin(k * Math.PI));
  mark(wind(b), "gust", BLOW);
  if (covered) {
    b.x.shield = Math.min(1, b.x.shield + STEP / BLOW);
    b.x.exposed = Math.max(0, b.x.exposed - 2.8 * STEP);
  } else b.x.exposed += STEP;
  if (b.x.exposed >= .35) return catchInLeaf(w, b);
  if (b.t < b.dur) return;
  if (b.x.shield < SAFE) return catchInLeaf(w, b);
  b.x.safe = 1;
  windOff(b);
  go(b, "carry");
  tell(w, "shelter", roof(b).pos);
}

function release(w: World, b: Boss, u: Body): void {
  if (b.act !== "offer" || !ready(u) || !gentle(b, u)) return catchInLeaf(w, b);
  const p = egg(b), [x, y, z] = p.pos;
  Object.assign(b.x, { carried: 0, fromX: x, fromY: y, fromZ: z });
  mark(p, "roll", ROLL);
  go(b, "receive", ROLL + .49);
  tell(w, "roll", p.pos);
}

function received(w: World, b: Boss): void {
  const p = egg(b), dst = front(b, TRAY_Z, NEST_Y);
  if (p.act === "roll") {
    const f = Math.min(1, b.t / ROLL), k = f * f * (3 - 2 * f);
    p.pos = [b.x.fromX + (dst[0] - b.x.fromX) * k, b.x.fromY + (dst[1] - b.x.fromY) * k + .12 * Math.sin(f * Math.PI),
      b.x.fromZ + (dst[2] - b.x.fromZ) * k];
    if (f < 1) return;
    p.pos = dst;
    mark(p, "nested");
    if (!b.x.demo) b.x.saved++;
    tell(w, "return", dst);
  }
  if (b.x.demo || b.t < b.dur) return;
  if (b.stage < 3) {
    b.stage++;
    reset(w, b);
  } else {
    go(b, "surrender", 1.22);
    tell(w, "surrender");
  }
}

function slipping(b: Boss): void {
  const p = egg(b), dst = leaf(b).pos, f = Math.min(1, b.t / b.dur);
  p.pos = [b.x.fromX + (dst[0] - b.x.fromX) * f, b.x.fromY + (EGG_Y - b.x.fromY) * f + .57 * Math.sin(Math.PI * f),
    b.x.fromZ + (dst[2] - b.x.fromZ) * f];
  if (f >= 1) {
    mark(p, "ready");
    go(b, "seek");
  }
}

function stray(b: Boss): void {
  const p = egg(b), to = trail(b).egg, f = Math.min(1, p.t / .85);
  p.pos = [to[0] + .86 * (1 - f), EGG_Y + .15 * Math.sin(Math.PI * f), to[2] - 1.47 * (1 - f)];
  if (f >= 1) mark(p, "ready");
}

function carry(w: World, b: Boss, u: Body): void {
  if (!b.x.input || !ready(u)) return release(w, b, u);
  follow(b, u);
  if (b.act === "carry") cross(w, b, u);
  else if (b.act === "shelter") weather(w, b, u);
  else if (b.act === "bow") {
    b.x.hatch = Math.min(1, b.t / b.dur);
    if (b.t >= b.dur) {
      go(b, "offer");
      tell(w, "offer", trayAt(b));
    }
  }
}

function cues(b: Boss, u: Body): void {
  const p = guide(b), on = (b.act === "seek" && egg(b).act === "ready") || ["carry", "shelter", "bow", "offer"].includes(b.act);
  const act = b.act === "offer" && gentle(b, u) ? "release"
    : b.act === "bow" || b.act === "offer" || b.act === "shelter" && inLeaf(b, u) ? "wait" : "ready";
  mark(p, on ? act : "off");
  if (on) {
    const [x, , z] = cuePoint(b);
    p.pos = [x, 0, z];
  }
  rim(b).pos = trayAt(b);
  mark(rim(b), b.x.hatch > 0 || b.act === "bow" ? "open" : "off");
}

function demo(w: World, b: Boss): void {
  const mate = teacherOf(w);
  if (!mate || w.state.brief || b.stage !== 1) return;
  if (b.act === "enter" && b.t >= b.dur) {
    b.x.demo = 1;
    go(b, "seek");
    tell(w, "land");
  }
  if (b.act === "seek" && canLift(b, mate)) lift(w, b);
  else if (b.x.carried) {
    b.x.input = Number(b.act !== "offer" || !gentle(b, mate));
    carry(w, b, mate);
  } else if (b.act === "receive") received(w, b);
  else if (b.act === "slip") slipping(b);
  cues(b, mate);
}

export const rusty: BossRules = {
  intro: 7.6,
  progress: ["lift", "stone", "shelter", "bow", "offer", "roll", "return"],
  create(w, stage) {
    const b: Boss = { id: "rusty", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI,
      stage, act: "enter", t: 0, dur: .73, size: 1, solid: 0, x: { ...aidX() } };
    reset(w, b);
    go(b, "enter", .73);
    return b;
  },
  begin(w) { reset(w, boss(w)); },
  controls: {
    active(w) {
      return !!w.state.boss && ["boss", "bossIntro"].includes(w.state.phase) && !DONE.has(boss(w).act);
    },
    input(w, input, _attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = boss(w), down = Number(!!input.grab);
      b.x.pressed = Number(down && !b.x.input);
      b.x.input = down;
      if (!b.x.carried && (swap || input.pick != null)) {
        const next = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (next && next.id !== w.state.active && ready(next)) play(w, next);
      }
      moveHero(w, b, active(w), input);
    },
    buttons(w) {
      const b = boss(w), u = active(w);
      if (w.state.phase === "boss" && ready(u) && (b.x.carried || canLift(b, u))) w.state.grabs = "grab";
    },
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
      b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (DONE.has(b.act) || w.state.phase === "lost") return;
    if (w.state.phase === "bossIntro") return demo(w, b);
    const u = active(w);
    if (b.x.actor !== u.id) {
      if (b.x.carried) catchInLeaf(w, b);
      b.x.actor = u.id;
    }
    if (b.act === "seek") {
      if (egg(b).act === "roll") stray(b);
      if (b.x.pressed && ready(u) && canLift(b, u)) lift(w, b);
    } else if (b.x.carried) carry(w, b, u);
    else if (b.act === "slip") slipping(b);
    else if (b.act === "receive") received(w, b);
    else if (b.act === "surrender" && b.t >= b.dur) {
      go(b, "dizzy");
      b.solid = 1;
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
    }
    cues(b, u);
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
  turn(w, _id, heading) { boss(w).heading = heading; },
  across(w) {
    const b = boss(w);
    if (w.state.phase !== "bossIntro" || w.state.brief || b.stage !== 1 || egg(b).act === "nested") return null;
    return cuePoint(b);
  },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) { boss(w).size = SMALL; go(boss(w), "flying"); },
  plopped(w) { go(boss(w), "dizzy"); },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - 2 * d.nx, 0, d.z - 2 * d.nz];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), p = guide(b);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo || p.act === "off") return null;
    const hint = b.act === "seek" ? "rusty-egg" : p.act === "release" ? "rusty-roll"
      : b.act === "shelter" ? p.act === "wait" ? "rusty-still" : "rusty-leaf"
      : p.act === "wait" ? "rusty-wait" : b.x.stone < trail(b).stones.length ? "rusty-stone" : "rusty-nest";
    return { hint, at: p.pos, first: true };
  },
};
