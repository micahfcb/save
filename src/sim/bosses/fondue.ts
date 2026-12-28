/** Push buoyant marshmallows upstream until their plugs leave the gravy boat dry. */
import { HOVER, STEP, type Boss, type TrailDot as Part, type V3 } from "../../contract.ts";
import { cast, pushOut } from "../ground.ts";
import { approach, clamp, dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { HERO } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const BOAT: V3 = [0, 0, -7.25];
const GAPS: V3[] = [[-2.65, .09, 5.4], [2.65, .09, 1], [-2.65, .09, -3.4], [2.65, .09, -7.8]];
const STOCK: V3[] = GAPS.map(([x, , z]) => [Math.sign(x) * 5.75, .63, z + 1.95]);
const WIDTH = 4.85, SOUTH = 10.2, NORTH = -10.6, LENGTH = 5.2;
const R = .72, PLUG = .98, WEDGE = .48, SMALL = .48;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["stock", "float", "push"]);
const part = (id: string, pos: V3, act: string, dur = 0, heading = Math.PI): Part => ({ id, pos: at(pos), act, t: 0, dur, heading });
const boss = (w: World) => w.state.boss!;
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const get = (b: Boss, id: string) => b.parts!.find((p) => p.id === id)!;
const hole = (b: Boss, i: number) => b.parts![4 + i];
const mallow = (b: Boss, i: number) => b.parts![4 + b.x.total + i];
const change = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };
const inRiver = (p: V3) => Math.abs(p[0]) < WIDTH && p[2] > NORTH && p[2] < SOUTH;
const poolFor = (b: Boss, z: number) => b.parts![clamp(Math.floor((z - NORTH) / LENGTH), 0, 3)];
const playing = (b: Boss) => b.act === "float" || b.act === "gate";

function arrange(b: Boss): void {
  const total = b.stage + 1;
  b.x.total = total;
  b.x.closed = b.x.gate = b.x.drain = 0;
  b.x.flow = 1;
  b.x.cueIndex = b.x.cueHole = -1;
  b.x.side = 1;
  b.parts = [
    ...Array.from({ length: 4 }, (_n, i) => part("pool", [0, .37, NORTH + LENGTH * (i + .5)], "run", LENGTH)),
    ...GAPS.slice(0, total).map((p) => part("gap", p, "open", PLUG)),
    ...STOCK.slice(0, total).map((p) => part("mallow", p, "stock", R)),
    part("gate", [WIDTH, .1, -4.8], b.stage === 3 ? "closed" : "off"),
    part("guide", [0, .06, 8], "off"),
  ];
  for (let i = 0; i < total; i++) {
    b.x["wet" + i] = b.x["pushed" + i] = 0;
    b.x["home" + i] = -1;
  }
}

function flowAt(b: Boss, p: V3): number {
  if (!inRiver(p)) return 0;
  const pool = poolFor(b, p[2]);
  return (pool.act === "dry" ? 0 : pool.act === "slow" ? .51 : 1) * (1.28 + .32 * (b.stage - 1)) * b.x.flow;
}
function gateVector(b: Boss, p: V3): number {
  return b.x.gate * clamp(1 - Math.abs(p[2] + 4.8) / 4.5, 0, 1);
}

function stepPools(b: Boss): void {
  const ending = b.act === "drain" || b.act === "grounded" || LIMP.has(b.act);
  const frac = b.x.closed / b.x.total;
  b.x.flow = approach(b.x.flow, ending ? 0 : 1 - .61 * frac, STEP * .84);
  b.x.drain = ending ? approach(b.x.drain, 1, STEP * .74) : 0;
  b.x.gate = approach(b.x.gate, get(b, "gate").act === "open" && !ending ? 1 : 0, STEP * .85);
  for (let i = 0; i < 4; i++) {
    const p = b.parts![i], h = 3 - i;
    const plugged = h < b.x.total && hole(b, h).act === "sealed";
    const level = ending ? .08 : plugged ? .18 : .37 - .11 * frac;
    p.pos[1] = approach(p.pos[1], level, STEP * (ending ? .25 : .23));
    p.act = p.pos[1] <= .091 ? "dry" : b.x.flow < .48 || plugged ? "slow" : "run";
    const side = gateVector(b, p.pos);
    p.heading = headingOf(side * .72, 1);
    p.t += STEP * (1.28 + .32 * (b.stage - 1)) * b.x.flow * (p.act === "slow" ? .51 : p.act === "dry" ? 0 : 1);
  }
}

export function pushMallow(w: World, p: Part, u: Body, currentX: number, currentZ: number, target?: V3): boolean {
  const r = Math.max(.28, p.dur), reach = HERO.r + r;
  const dx = p.pos[0] - u.pos[0], dz = p.pos[2] - u.pos[2], d = hyp(dx, dz);
  const vx = u.mind.vx, vz = u.mind.vz, speed = hyp(vx, vz);
  const nx = d > .01 ? dx / d : dirX(u.heading), nz = d > .01 ? dz / d : dirZ(u.heading);
  const forward = vx * nx + vz * nz;
  const grounded = u.act === "idle" || u.act === "move";
  const pushing = grounded && u.carries === undefined && u.pos[1] < HOVER + .65 &&
    d <= reach + .13 && forward > Math.max(.43, .35 * speed);
  if (pushing) {
    let steerX = .72 * vx / speed + .28 * nx, steerZ = .72 * vz / speed + .28 * nz;
    if (target) {
      const gx = target[0] - p.pos[0], gz = target[2] - p.pos[2], span = hyp(gx, gz) || 1;
      if (span < 2.9 && (steerX * gx + steerZ * gz) / span > .61) {
        steerX = .69 * steerX + .31 * gx / span;
        steerZ = .69 * steerZ + .31 * gz / span;
      }
    }
    const n = hyp(steerX, steerZ);
    const travel = cast(w.ground, p.pos[0], p.pos[2], steerX / n, steerZ / n, Math.min(5.75, forward * .95 + .3) * STEP, r, "walk");
    p.pos[0] += steerX / n * travel;
    p.pos[2] += steerZ / n * travel;
    p.heading = headingOf(steerX, steerZ);
  }
  p.pos[0] += currentX * STEP;
  p.pos[2] += currentZ * STEP;
  pushOut(w.ground, p.pos, r);
  if (grounded && d < reach && u.pos[1] < HOVER + .65) {
    const x = p.pos[0] - u.pos[0], z = p.pos[2] - u.pos[2], distance = hyp(x, z);
    const slide = Math.min(.18, Math.max(0, reach - distance));
    u.pos[0] -= (distance > .01 ? x / distance : nx) * slide;
    u.pos[2] -= (distance > .01 ? z / distance : nz) * slide;
    pushOut(w.ground, u.pos, HERO.r);
  }
  return pushing;
}

function finishing(w: World, b: Boss, p: Part, i: number): boolean {
  if (p.act === "plug") return true;
  if (p.act === "wedge") {
    const h = hole(b, b.x["home" + i]);
    p.pos[0] = approach(p.pos[0], h.pos[0], 3.2 * STEP);
    p.pos[2] = approach(p.pos[2], h.pos[2], 3.2 * STEP);
    p.pos[1] = approach(p.pos[1], .44, 1.2 * STEP);
    p.dur = approach(p.dur, PLUG, 1.55 * STEP);
    if (p.t >= WEDGE) {
      p.dur = PLUG;
      p.pos = [h.pos[0], .44, h.pos[2]];
      change(p, "plug");
      change(h, "sealed");
      b.x.closed++;
      tell(w, "seal", h.pos);
    }
    return true;
  }
  if (p.act !== "melt") return false;
  p.dur = Math.max(.01, p.dur - STEP * .61);
  if (p.t >= .72) {
    p.pos = at(STOCK[i]);
    p.dur = R;
    change(p, "stock");
    b.x["wet" + i] = b.x["pushed" + i] = 0;
    tell(w, "return", p.pos);
  }
  return true;
}

function marshmallows(w: World, b: Boss, u: Body, demo = false): void {
  const total = demo ? 1 : b.x.total;
  for (let i = 0; i < total; i++) {
    const p = mallow(b, i);
    if (finishing(w, b, p, i)) continue;
    let closest: Part | undefined, best = Infinity, home = -1;
    for (let k = 0; k < total; k++) {
      const h = hole(b, k), q = flatDist(p.pos, h.pos);
      if (h.act !== "open" || q >= best) continue;
      best = q;
      closest = h;
      home = k;
    }
    const water = flowAt(b, p.pos), side = gateVector(b, p.pos), wet = inRiver(p.pos);
    const pushed = pushMallow(w, p, u, .27 * water * side, .30 * water, closest?.pos);
    if (pushed) {
      if (!b.x["pushed" + i]) tell(w, "push", p.pos);
      b.x["pushed" + i] = 1;
      change(p, "push");
    } else if (p.act !== "push" || p.t >= .12) change(p, wet ? "float" : "stock");
    if (wet) b.x["wet" + i] += STEP * (1 + side * .25) * (b.stage === 3 ? 1 : b.stage === 2 ? .80 : .65);
    p.dur = Math.max(.32, R - .028 * b.x["wet" + i]);
    p.pos[1] = approach(p.pos[1], wet ? poolFor(b, p.pos[2]).pos[1] + p.dur * .52 : p.dur * .87, 2.1 * STEP);
    if (closest && b.x["pushed" + i] && flatDist(p.pos, closest.pos) < 1.04) {
      b.x["home" + i] = home;
      change(p, "wedge");
      change(closest, "wedge");
      tell(w, "wedge", closest.pos);
    } else if (b.x["wet" + i] > 14.2 || (b.x["pushed" + i] && p.pos[2] > SOUTH + .18 && Math.abs(p.pos[0]) < WIDTH + .25)) {
      change(p, "melt");
      tell(w, "melt", p.pos);
    }
  }
}

function updateGuide(b: Boss, pos: V3, demo = false): void {
  const cue = get(b, "guide"), total = demo ? 1 : b.x.total;
  let h = -1;
  for (let i = 0; i < total; i++) if (hole(b, i).act === "open") { h = i; break; }
  if ((!playing(b) && !demo) || h < 0) {
    change(cue, "off");
    return;
  }
  const goal = hole(b, h).pos;
  let i = b.x.cueIndex;
  if (b.x.cueHole !== h || i < 0 || !FREE.has(mallow(b, i).act)) {
    let distance = Infinity;
    i = -1;
    for (let k = 0; k < total; k++) {
      const p = mallow(b, k), q = flatDist(p.pos, goal);
      if (!FREE.has(p.act) || q >= distance) continue;
      distance = q;
      i = k;
    }
    b.x.cueIndex = i;
    b.x.cueHole = h;
    b.x.side = 0;
  }
  if (i < 0) {
    cue.pos = [STOCK[h][0], .06, STOCK[h][2]];
    change(cue, "recover");
    return;
  }
  const p = mallow(b, i), q = p.pos;
  const dx = goal[0] - q[0], dz = goal[2] - q[2], d = hyp(dx, dz) || 1;
  const x = dx / d, z = dz / d, distance = p.dur + HERO.r;
  const along = (pos[0] - q[0]) * x + (pos[2] - q[2]) * z;
  const aside = (pos[2] - q[2]) * x - (pos[0] - q[0]) * z;
  cue.heading = headingOf(x, z);
  if (along < -.68 && along > -2.15 && Math.abs(aside) < .66) {
    cue.pos = [goal[0], .06, goal[2]];
    change(cue, "push");
    return;
  }
  let sx = q[0] - x * (distance + .43), sz = q[2] - z * (distance + .43);
  if (along > -.55 && distToLine(q[0], q[2], pos[0], pos[2], sx, sz) < distance + .30) {
    if (!b.x.side) b.x.side = aside < 0 ? -1 : 1;
    const flank = distance + .82;
    sx -= z * flank * b.x.side;
    sz += x * flank * b.x.side;
  }
  cue.pos = [sx, .06, sz];
  change(cue, "line");
}

function carryCurrent(w: World, b: Boss): void {
  const u = active(w), flow = flowAt(b, u.pos), side = gateVector(b, u.pos);
  if (flow <= 0 || u.act === "grab" || u.act === "turned" || u.act === "squashed" || u.pos[1] > HOVER + .65) return;
  u.pos[0] += STEP * side * flow * .72;
  u.pos[2] += STEP * flow * .69;
  pushOut(w.ground, u.pos, HERO.r);
}

function finishRound(w: World, b: Boss): void {
  if (b.act === "gate" && b.t >= b.dur) {
    change(get(b, "gate"), "open");
    go(b, "float");
    tell(w, "gate", get(b, "gate").pos);
  }
  if (b.x.closed >= b.x.total) {
    go(b, "drain", 1.49);
    tell(w, "drain");
  } else if (b.stage === 3 && b.x.closed > 0 && get(b, "gate").act === "closed") {
    change(get(b, "gate"), "warn");
    go(b, "gate", 1.4);
    tell(w, "warn", get(b, "gate").pos);
  }
}

const body = makeBulk(0, 1.05), bulks = [body];

export const fondue: BossRules = {
  intro: 5.55,
  progress: ["push", "wedge", "seal", "drain", "ground", "full"],
  create(_w, stage) {
    const b: Boss = {
      id: "fondue", pos: [BOAT[0], .37, BOAT[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 1.12, size: 1, solid: 0,
      x: { demo: 0, rounds: stage - 1 },
    };
    arrange(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    arrange(b);
    go(b, "float");
    updateGuide(b, active(w).pos);
  },
  across(w) {
    const b = boss(w), cue = get(b, "guide");
    if (w.state.phase !== "bossIntro" || w.state.brief || cue.act === "off") return null;
    return cue.pos;
  },
  controls: {
    active: () => false,
    input() {},
    buttons() {},
    floor(w, u) {
      return inRiver(u.pos) ? Math.max(0, poolFor(boss(w), u.pos[2]).pos[1] - .10) * .78 : 0;
    },
  },
  action: {
    active: (w) => w.state.phase === "boss" && !LIMP.has(boss(w).act),
    marked: () => null,
    press() {},
    button: "none",
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) if (p.id !== "pool") p.t += STEP;
    stepPools(b);
    if (!LIMP.has(b.act)) {
      const pool = poolFor(b, b.pos[2]);
      const wet = Math.max(0, pool.pos[1] - .08);
      b.pos[1] = (wet + Math.sin(pool.t * 2.2) * wet * .20) * (1 - b.x.drain);
    }
    if (w.state.phase === "bossIntro") {
      const mate = partnerOf(w);
      if (!w.state.brief && mate) {
        b.x.demo = 1;
        marshmallows(w, b, mate, true);
        updateGuide(b, mate.pos, true);
      }
      return;
    }
    if (w.state.phase !== "boss") return;
    if (playing(b)) {
      const hero = active(w);
      carryCurrent(w, b);
      marshmallows(w, b, hero);
      finishRound(w, b);
    } else if (b.act === "drain" && b.t >= b.dur) {
      b.x.rounds = b.stage;
      b.pos[1] = 0;
      if (b.stage < 3) {
        b.stage++;
        arrange(b);
        go(b, "float");
      } else {
        go(b, "grounded", .88);
        tell(w, "ground");
      }
    } else if (b.act === "grounded" && b.t >= b.dur) {
      go(b, "dizzy", 16 + w.tune.dizzyMore);
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
    } else if (b.act === "carried") b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
    else if (b.act === "jailed" && b.t >= b.dur) win(w);
    updateGuide(b, active(w).pos);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (b.act === "carried" || b.act === "flying" || b.act === "jailed") return [];
    body.x = b.pos[0];
    body.z = b.pos[2];
    return bulks;
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) <= reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) { boss(w).heading = heading; },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    go(boss(w), "dizzy", 16 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), cue = get(b, "guide");
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    return cue.act === "off" ? null : { hint: "fondue-" + cue.act, at: cue.pos, first: true };
  },
};
