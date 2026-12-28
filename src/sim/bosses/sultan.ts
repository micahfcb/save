/** Print walls with wet sand, cut a real route, then shelter as the wash reaches the castle. */
import { STEP, type Boss, type Input, type TrailDot as Part, type V3 } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp, mix, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

export const SULTAN_CENTER: V3 = [0, 0, -3.5];
export const SULTAN_WALL_WIDTH = 3.15;
const C = SULTAN_CENTER, WIDTH = SULTAN_WALL_WIDTH, SMALL = .49;
const MOLDS = [[-3.2, 4.7], [3.2, 4.7], [-5.8, 6.9]];
const PILES = [[-2.4, 8.55], [3.35, 9.25]];
const LANES = [-6.6, -4.4, -2.2, 0, 2.2, 4.4, 6.6];
const RANGE = 1.57, WAVE_SPEED = 7.9;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const part = (id: string, pos: V3, act: string, dur = 0, heading = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading });
const boss = (w: World) => w.state.boss!;
const get = (b: Boss, id: string) => b.parts!.find((p) => p.id === id)!;
const set = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, stage: boss(w).stage, pos: at(pos) });
const wall = (b: Boss, i: number) => b.parts![9 + i];
const channel = (b: Boss, i: number) => b.parts![12 + i];
const wave = (b: Boss, i: number) => b.parts![16 + i];
const sand = (b: Boss, i: number) => b.parts![2 + i];
const idOf = (b: Boss, p: Part) => -2 - b.parts!.indexOf(p);
const wallCount = (b: Boss) => b.stage === 3 ? 3 : 2;
const landed = (act: string) => act === "built" || act === "wet";

export function beachPoint(h: number, x: number, z: number, y: number): V3 {
  return [C[0] + Math.cos(h) * x - Math.sin(h) * z, y, C[2] + Math.sin(h) * x + Math.cos(h) * z];
}
const world = (b: Boss, x: number, z: number, y = 0) => beachPoint(b.x.sea, x, z, y);
const localX = (b: Boss, p: V3) => (p[0] - C[0]) * Math.cos(b.x.sea) + (p[2] - C[2]) * Math.sin(b.x.sea);
const localZ = (b: Boss, p: V3) => -(p[0] - C[0]) * Math.sin(b.x.sea) + (p[2] - C[2]) * Math.cos(b.x.sea);
const bend = (b: Boss) => b.stage === 2 ? -.62 : .56;

function node(b: Boss, i: number): V3 {
  return world(b, [0, 0, bend(b), bend(b) * .64, 0][i], [7.45, 5.45, 3.45, 1.70, .12][i], .06);
}
function arrange(b: Boss): void {
  b.x.sea = b.stage === 3 ? Math.PI / 2 : 0;
  b.x.walls = b.x.cut = b.x.load = b.x.tool = b.x.crab = b.x.swept = b.x.under = 0;
  b.x.mold = -1;
  b.x.print = 0;
  b.parts = [
    part("bucket", world(b, -5.9, 9.3, .45), "stock"),
    part("spade", world(b, 5.2, 6.9, .35), "park"),
    ...PILES.map(([x, z]) => part("sand", world(b, x, z, .07), "loose", .84)),
    part("crab", world(b, 5.65, 10.9, .15), b.stage === 1 ? "off" : "ready"),
    part("foam", world(b, 0, 13.2, .09), "ready", 14.2, b.x.sea),
    part("gull", world(b, -4.9, 12.6, 2.2), "ready", 0, b.x.sea),
    part("shelter", world(b, -3.2, 2.55, .065), "off", 1.18, b.x.sea),
    part("guide", world(b, 0, 9, .07), "off"),
    ...MOLDS.map(([x, z], i) => part("wall", world(b, x, z), i < wallCount(b) ? "mold" : "off", WIDTH, b.x.sea)),
    ...Array.from({ length: 4 }, (_, i) => {
      const a = node(b, i), d = node(b, i + 1), dx = d[0] - a[0], dz = d[2] - a[2];
      return part("channel", [(a[0] + d[0]) / 2, .043, (a[2] + d[2]) / 2], "trace", hyp(dx, dz), headingOf(dx, dz));
    }),
    ...LANES.map((x) => part("wave", world(b, x, 13.2, .11), "off", 1.95, b.x.sea)),
  ];
  b.pos = at(C);
  b.size = 1;
  b.heading = Math.PI;
}
function cue(b: Boss, act: string, pos: V3): void {
  const p = get(b, "guide");
  p.pos[0] = pos[0];
  p.pos[2] = pos[2];
  set(p, act);
}
function closest(b: Boss, from: V3, id: "wall" | "sand"): Part | undefined {
  let distance = Infinity, near: Part | undefined;
  for (const p of b.parts!) {
    if (p.id !== id || p.act !== (id === "wall" ? "mold" : "loose")) continue;
    const d = flatDist(from, p.pos);
    if (d >= distance) continue;
    distance = d;
    near = p;
  }
  return near;
}
function guide(b: Boss, from: V3): void {
  if (b.act === "build") {
    const id = b.x.tool === 0 ? "bucket" : b.x.load < 1 ? "fill" : "print";
    const p = id === "bucket" ? get(b, "bucket") : closest(b, from, id === "fill" ? "sand" : "wall");
    if (p) cue(b, id, p.pos);
    else set(get(b, "guide"), "off");
  } else if (b.act === "dig") {
    if (!b.x.tool) cue(b, "spade", get(b, "spade").pos);
    else cue(b, "cut", node(b, Math.min(4, b.x.cut)));
  } else if (b.act === "shelter" || b.act === "warn" || b.act === "wave") cue(b, "shelter", get(b, "shelter").pos);
  else set(get(b, "guide"), "off");
}
function carryTool(b: Boss, u: Body): void {
  if (!b.x.tool) return;
  const p = get(b, b.x.tool === 1 ? "bucket" : "spade");
  p.pos[0] = u.pos[0] + dirX(u.heading) * .66;
  p.pos[1] = u.pos[1] + (b.x.tool === 1 ? .22 : -.25);
  p.pos[2] = u.pos[2] + dirZ(u.heading) * .66;
  p.heading = u.heading;
  p.dur = 0;
}
function pickup(w: World, b: Boss, partId: "bucket" | "spade", u: Body): void {
  b.x.tool = partId === "bucket" ? 1 : 2;
  set(get(b, partId), "held");
  carryTool(b, u);
  tell(w, partId, u.pos);
}
function fill(w: World, b: Boss, u: Body): void {
  if (b.x.tool !== 1 || b.x.load >= 1) return;
  const p = closest(b, u.pos, "sand");
  if (!p || flatDist(p.pos, u.pos) > 1.15) return;
  b.x.load = Math.min(1, b.x.load + STEP * 2.82);
  if (b.x.load >= 1) {
    set(get(b, "bucket"), "full");
    tell(w, "fill", p.pos);
  }
}
function print(b: Boss, p: Part): void {
  const bucket = get(b, "bucket");
  b.x.fromX = bucket.pos[0];
  b.x.fromY = bucket.pos[1];
  b.x.fromZ = bucket.pos[2];
  b.x.mold = b.parts!.indexOf(p) - 9;
  set(bucket, "flip");
  set(p, "print");
  go(b, "print", .72);
}
function stamp(w: World, b: Boss, demo: boolean): void {
  const p = wall(b, b.x.mold), bucket = get(b, "bucket");
  const f = clamp(b.t / b.dur, 0, 1), eased = f * f * (3 - 2 * f);
  b.x.print = f;
  bucket.pos[0] = mix(b.x.fromX, p.pos[0], eased);
  bucket.pos[1] = mix(b.x.fromY, .84, eased) + Math.sin(f * Math.PI) * .62;
  bucket.pos[2] = mix(b.x.fromZ, p.pos[2], eased);
  bucket.dur = Math.PI * Math.sin(f * Math.PI / 2);
  if (f < 1) return;
  set(p, "built");
  b.x.walls++;
  b.x.load = 0;
  b.x.print = 0;
  bucket.dur = 0;
  tell(w, "print", p.pos);
  if (!demo && b.x.walls === wallCount(b)) {
    b.x.tool = 0;
    bucket.pos = world(b, -5.9, 9.3, .45);
    set(bucket, "park");
    set(get(b, "spade"), "stock");
    go(b, "dig");
  } else {
    set(bucket, "held");
    go(b, "build");
  }
}
function crab(w: World, b: Boss): void {
  if (b.stage === 1 || b.x.walls < 1) return;
  const p = get(b, "crab"), first = sand(b, 0);
  if (!b.x.crab) {
    b.x.crab = 1;
    set(p, "walk");
    tell(w, "crab", p.pos);
  }
  const target = b.x.crab === 1 ? first.pos : world(b, 6.2, 12.3, .15);
  const dx = target[0] - p.pos[0], dz = target[2] - p.pos[2], d = hyp(dx, dz);
  if (b.x.crab > 2) return;
  if (d > .13) {
    const move = Math.min(d, 5.45 * STEP) / d;
    p.pos[0] += dx * move;
    p.pos[2] += dz * move;
    p.heading = headingOf(dx, dz);
  } else if (b.x.crab === 1) {
    if (first.act === "loose") set(first, "empty");
    b.x.crab = 2;
    set(p, "carry");
    tell(w, "crab", first.pos);
  } else {
    b.x.crab = 3;
    set(p, "off");
  }
}

function stepSpade(w: World, input: Input): void {
  const a = active(w), len = hyp(input.move[0], input.move[1]);
  if (a.act === "turned" || a.act === "squashed" || a.act === "catchAndSlam") return;
  const moving = len >= HERO.deadZone;
  const x = moving ? input.move[0] / Math.max(1, len) : 0, z = moving ? input.move[1] / Math.max(1, len) : 0;
  const sin = Math.sin(input.camera), cos = Math.cos(input.camera);
  const wx = x * cos + z * sin, wz = x * sin - z * cos;
  walk(w, a, wx, wz, HERO.speed * .89, moving ? HERO.accel : HERO.brake);
  if (moving) {
    a.heading = turnTo(a.heading, headingOf(wx, wz), STEP * HERO.turn);
    if (a.act !== "move") setAct(a, "move");
  } else if (a.act === "move" || a.act === "grab") setAct(a, "idle");
}
function dig(w: World, b: Boss, a: Body): void {
  if (b.x.tool !== 2) return;
  const p = get(b, "spade");
  carryTool(b, a);
  const near = flatDist(a.pos, node(b, b.x.cut)) <= .96;
  const digging = w.held.grab && (a.act === "move" || (near && a.act === "idle"));
  set(p, digging ? "drag" : "held");
  if (!digging || !near) return;
  if (b.x.cut > 0) {
    // Two overlapping marks still require a step. Stopping on a mark is safe.
    if (hyp(a.pos[0] - b.x.cutX, a.pos[2] - b.x.cutZ) < .72) return;
    set(channel(b, b.x.cut - 1), "cut");
  }
  b.x.cutX = a.pos[0];
  b.x.cutZ = a.pos[2];
  b.x.cut++;
  tell(w, "cut", a.pos);
  if (b.x.cut < 5) return;
  b.x.tool = 0;
  p.pos = world(b, 1.3, 1.3, .32);
  set(p, "park");
  set(get(b, "shelter"), "ready");
  go(b, "shelter");
}
function sheltered(b: Boss, pos: V3): boolean {
  const x = localX(b, pos), z = localZ(b, pos);
  for (let i = 0; i < wallCount(b); i++) {
    const [side, row] = MOLDS[i];
    if (landed(wall(b, i).act) && Math.abs(x - side) < WIDTH / 2 - .04 && z <= row - .55 && z > row - 3.35) return true;
  }
  return false;
}
function waterX(b: Boss, z: number): number {
  if (z >= 5.45 || z <= .12) return 0;
  if (z >= 3.45) return bend(b) * (5.45 - z) / 2;
  if (z >= 1.70) return mix(bend(b) * .64, bend(b), (z - 1.70) / 1.75);
  return bend(b) * .64 * (z - .12) / 1.58;
}
function startWave(w: World, b: Boss): void {
  for (const [i, x] of LANES.entries()) {
    const p = wave(b, i);
    p.pos = world(b, x, 13.2, .11);
    p.heading = b.x.sea;
    set(p, "rush");
  }
  set(get(b, "foam"), "rush");
  b.x.swept = b.x.under = 0;
  go(b, "wave", 2.27);
  tell(w, "wave", get(b, "foam").pos);
}
function routeWater(w: World, b: Boss, hero: Body): void {
  const px = localX(b, hero.pos), pz = localZ(b, hero.pos);
  const safe = sheltered(b, hero.pos);
  for (const [i, lane] of LANES.entries()) {
    const p = wave(b, i);
    if (p.act !== "rush") {
      if (p.act === "stop" && p.t > .76) set(p, "off");
      continue;
    }
    const old = localZ(b, p.pos), moved = old - WAVE_SPEED * STEP;
    let stop: number | null = null;
    for (let j = 0; j < wallCount(b); j++) {
      const [side, row] = MOLDS[j], edge = row + .58;
      if (!landed(wall(b, j).act) || Math.abs(lane - side) > WIDTH / 2 || old < edge || moved > edge) continue;
      if (stop === null || edge > stop) stop = edge;
      set(wall(b, j), "wet");
    }
    const z = stop ?? moved, x = i === 3 && b.x.cut >= 5 ? waterX(b, z) : lane;
    p.pos = world(b, x, z, .11);
    if (!safe && Math.abs(px - x) <= 1.21 && pz <= old + .35 && pz >= z - .35 && !b.x.swept) {
      b.x.swept = 1;
      tell(w, "swept", hero.pos);
    }
    if (stop !== null) set(p, "stop");
    else if (i === 3 && b.x.cut >= 5) {
      const ahead = waterX(b, z - .13), dx = ahead - x;
      p.heading = headingOf(Math.cos(b.x.sea) * dx + .13 * Math.sin(b.x.sea), Math.sin(b.x.sea) * dx - .13 * Math.cos(b.x.sea));
      for (let j = 0; j < 4; j++) {
        const q = channel(b, j);
        if (q.act === "cut" && z < localZ(b, q.pos) + q.dur * .47) set(q, "wet");
      }
      if (z <= .37 && flatDist(p.pos, b.pos) < 1.03) b.x.under = 1;
    }
    if (z < -2.25) set(p, "off");
  }
  if (b.x.swept && !safe) {
    hero.pos[0] += dirX(b.x.sea) * STEP * .64;
    hero.pos[2] += dirZ(b.x.sea) * STEP * .64;
    pushOut(w.ground, hero.pos, HERO.r);
  }
  if (b.t < b.dur) return;
  const f = get(b, "foam");
  set(f, "ready");
  for (let i = 0; i < LANES.length; i++) set(wave(b, i), "off");
  if (b.x.under && !b.x.swept && safe) {
    b.x.rounds = b.stage;
    go(b, "wash", b.stage === 3 ? 1.26 : .86);
    tell(w, "wash");
  } else {
    go(b, "shelter");
    tell(w, "return", f.pos);
  }
}

const body = makeBulk(0, .97), walls = Array.from({ length: 3 }, () => makeBulk(WIDTH / 2, .84));
const bulks = [body];

export const sultan: BossRules = {
  intro: 5.65,
  progress: ["bucket", "fill", "print", "spade", "cut", "warn", "wave", "wash", "full"],
  create(_w, stage) {
    const b: Boss = {
      id: "sultan", pos: at(C), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 1.13, size: 1, solid: 0,
      x: { rounds: stage - 1 },
    };
    arrange(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    arrange(b);
    go(b, "build");
    guide(b, active(w).pos);
  },
  across(w) {
    const b = boss(w);
    if (w.state.phase !== "bossIntro" || w.state.brief || b.stage !== 1 || b.x.walls) return null;
    const p = get(b, "guide");
    return p.act === "off" ? get(b, "bucket").pos : p.pos;
  },
  controls: {
    active: (w) => w.state.phase === "boss" && boss(w).act === "dig" && boss(w).x.tool === 2,
    input: stepSpade,
    buttons(w) { w.state.grabs = "grab"; },
  },
  action: { active: (w) => w.state.phase === "boss" && !LIMP.has(boss(w).act), marked: () => null, press() {}, button: "none" },
  step(w) {
    const b = boss(w), phase = w.state.phase;
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (phase === "bossIntro") {
      const mate = partnerOf(w);
      if (!mate || w.state.brief || b.stage !== 1 || b.x.walls) return;
      if (b.act === "enter") go(b, "build");
      if (b.act === "build") {
        if (!b.x.tool && flatDist(mate.pos, get(b, "bucket").pos) < 1.13) pickup(w, b, "bucket", mate);
        carryTool(b, mate);
        fill(w, b, mate);
        const p = closest(b, mate.pos, "wall");
        if (p && b.x.load >= 1 && flatDist(mate.pos, p.pos) < 1.13) print(b, p);
      } else if (b.act === "print") stamp(w, b, true);
      guide(b, mate.pos);
      return;
    }
    if (phase !== "boss") return;
    const hero = active(w), gull = get(b, "gull");
    gull.pos[1] = 2.20 + .18 * Math.sin(w.state.phaseT * 3.3);
    crab(w, b);
    if (b.act === "build") {
      carryTool(b, hero);
      fill(w, b, hero);
    } else if (b.act === "print") stamp(w, b, false);
    else if (b.act === "dig") dig(w, b, hero);
    else if (b.act === "shelter" && sheltered(b, hero.pos)) {
      set(get(b, "foam"), "warn");
      set(gull, "warn");
      go(b, "warn", 1.50);
      tell(w, "warn", get(b, "foam").pos);
    } else if (b.act === "warn" && b.t >= b.dur) startWave(w, b);
    else if (b.act === "wave") routeWater(w, b, hero);
    else if (b.act === "wash") {
      const f = clamp(b.t / b.dur, 0, 1);
      b.size = mix(1, b.stage === 3 ? .76 : .82, f);
      b.pos[1] = Math.sin(f * Math.PI) * .34;
      if (f >= 1) {
        if (b.stage < 3) {
          b.stage++;
          arrange(b);
          go(b, "build");
        } else {
          b.pos[1] = 0;
          go(b, "dizzy", 18 + w.tune.dizzyMore);
          say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
          tell(w, "full");
        }
      }
    } else if (b.act === "carried") b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
    else if (b.act === "jailed" && b.t >= b.dur) win(w);
    guide(b, hero.pos);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (b.act === "carried" || b.act === "flying" || b.act === "jailed") return [];
    body.x = b.pos[0];
    body.z = b.pos[2];
    bulks.length = 1;
    for (let i = 0; i < wallCount(b); i++) {
      const p = wall(b, i), o = walls[i];
      if (!landed(p.act)) continue;
      o.x = p.pos[0];
      o.z = p.pos[2];
      o.heading = b.x.sea + Math.PI;
      bulks.push(o);
    }
    return bulks;
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w), p: V3 = [x, 0, z];
    if (b.act === "dizzy" && flatDist(p, b.pos) <= reach) return BOSS;
    let target: Part | undefined;
    if (b.act === "build") {
      if (b.x.tool === 0) target = get(b, "bucket");
      else if (b.x.load === 1) target = closest(b, p, "wall");
    } else if (b.act === "dig" && b.x.tool === 0) target = get(b, "spade");
    return target && flatDist(p, target.pos) <= Math.min(reach, RANGE) ? idOf(b, target) : null;
  },
  posOf(w, id) {
    const b = boss(w);
    return id === BOSS ? b.pos : b.parts![-2 - id]?.pos ?? b.pos;
  },
  pull(w, id) {
    const b = boss(w), p = b.parts![-2 - id], u = active(w);
    if (b.act === "build" && b.x.tool === 0 && p?.id === "bucket") {
      pickup(w, b, "bucket", u);
      return true;
    }
    if (b.act === "build" && b.x.load === 1 && p?.id === "wall" && p.act === "mold") {
      print(b, p);
      return true;
    }
    if (b.act === "dig" && b.x.tool === 0 && p?.id === "spade") {
      pickup(w, b, "spade", u);
      return true;
    }
    return false;
  },
  turn(w, _id, heading) { boss(w).heading = heading; },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = .76;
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
    return p.act === "off" ? null : { hint: "sultan-" + p.act, at: p.pos, first: true };
  },
};
