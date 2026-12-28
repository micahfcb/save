/** A live packing line. The test parcel and Bella take the same switches. */
import { HOVER, STEP, type Boss, type TrailDot as Part, type V3 } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp, mix, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, setAct, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const START: V3 = [0, 0, 9.2], WAIT: V3 = [-3.6, 0, 8.5], SPOOL: V3 = [3.6, .32, 7.6];
const ROWS = [4.8, 0, -4.8];
const BELT_W = 1.92, REACH = 2.25, R = .82, SMALL = .48;
const BOX_Z = [-.3, -5.1, -10.4];
const OFF = new Set(["dizzy", "carried", "flying", "jailed"]);
const part = (id: string, pos: V3, act = "off", heading = 0, dur = 0): Part => ({ id, pos: at(pos), act, heading, t: 0, dur });
const boss = (w: World) => w.state.boss!;
const get = (b: Boss, id: string) => b.parts!.find((p) => p.id === id)!;
const tell = (w: World, what: string, pos = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const change = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };
const routeIndex = (row: number, side: number) => 1 + row * 4 + side * 2;
const bit = (bits: number, row: number) => (bits >> row) & 1;
const mask = (stage: number) => (1 << stage) - 1;
const wrong = (b: Boss) => b.x.chosen ^ b.x.want;
const leverIndex = (b: Boss, row: number) => 1 + 4 * b.stage + row;
const lever = (b: Boss, row: number) => b.parts![leverIndex(b, row)];
const target = (b: Boss, id: string) => -2 - b.parts!.indexOf(get(b, id));

type Track = { from: V3; to: V3; len: number; dx: number; dz: number; heading: number; cross: boolean };
type Layout = { tracks: Track[]; box: V3; bins: V3[] };

function track(from: V3, to: V3, cross = false): Track {
  const x = to[0] - from[0], z = to[2] - from[2], len = hyp(x, z);
  return { from, to, len, dx: x / len, dz: z / len, heading: headingOf(x, z), cross };
}
function build(stage: number, want: number): Layout {
  const finalSide = bit(want, stage - 1);
  const box: V3 = [5.1 * (stage === 3 ? 1 - 2 * finalSide : 2 * finalSide - 1), 0, BOX_Z[stage - 1]];
  const rows: V3[] = ROWS.map((z) => [0, 0, z]);
  const tracks = [track(START, rows[0])], bins: V3[] = [];
  for (const [row, j] of rows.slice(0, stage).entries()) {
    const last = row === stage - 1;
    for (const side of [0, 1]) {
      const sign = side * 2 - 1, good = side === bit(want, row);
      const bend: V3 = [sign * 4.9, 0, j[2] - 1.75];
      const end: V3 = last
        ? (good ? box : [-box[0], 0, box[2]])
        : good ? rows[row + 1] : [sign * 7.2, 0, j[2] - 3.55];
      tracks.push(track(j, bend), track(bend, end, last && stage === 3));
      if (!good) bins.push(end);
    }
  }
  return { tracks, box, bins };
}
const LAYOUTS = [1, 2, 3].map((s) => Array.from({ length: 1 << s }, (_, want) => build(s, want)));
const layoutOf = (b: Boss) => LAYOUTS[b.stage - 1][b.x.want];
const on = (track: Track, pos: V3, distance: number, y: number) => {
  pos[0] = track.from[0] + distance * track.dx;
  pos[1] = y;
  pos[2] = track.from[2] + distance * track.dz;
};

function arrange(b: Boss): void {
  const { tracks, box, bins } = layoutOf(b);
  const belts = tracks.map((line) => {
    const p = part(line.cross ? "cross" : "belt", line.from, "run", line.heading, line.len);
    on(line, p.pos, line.len / 2, line.cross && line.dx > 0 ? .105 : .06);
    return p;
  });
  const levers = ROWS.slice(0, b.stage).map((z, i) => part("lever", [i === 1 ? -1.9 : 1.9, .14, z], "wrong"));
  const prints = tracks.flatMap((line, i) => {
    if (i > 0 && (i % 2 === 0 || bit(b.x.want, Math.floor((i - 1) / 4)) !== Math.floor(((i - 1) % 4) / 2))) return [];
    return [.34, .65].map((f) => {
      const p = part("foot", line.from, "stamp", line.heading);
      on(line, p.pos, line.len * f, .08);
      return p;
    });
  });
  b.parts = [
    ...belts, ...levers, ...prints, ...bins.map((p) => part("bin", p, "ready")), part("box", box, "open"),
    part("dock", START, "ready"), part("parcel", [START[0], .52, START[2]]), part("ribbon", SPOOL), part("guide", START),
  ];
}

function display(b: Boss, w: World): void {
  const { tracks } = layoutOf(b);
  for (const [i, line] of tracks.entries()) {
    const p = b.parts![i];
    const row = Math.floor((i - 1) / 4), side = Math.floor(((i - 1) % 4) / 2);
    const selected = i === 0 || bit(b.x.chosen, row) === side;
    p.act = selected ? (i === b.x.line && (b.act === "test" || b.act === "ride") && b.x.pause <= 0 ? "route" : "run") : "idle";
    if (selected) p.t += STEP * (p.act === "route" ? b.x.speed : 2.3);
    p.heading = line.heading;
  }
  for (let row = 0; row < b.stage; row++) {
    const p = lever(b, row), selected = bit(b.x.chosen, row);
    p.heading = tracks[routeIndex(row, selected)].heading;
    change(p, bit(wrong(b), row) ? "wrong" : "right");
  }
  const ribbon = get(b, "ribbon"), cue = get(b, "guide");
  if (ribbon.act === "held") {
    const u = active(w);
    ribbon.pos[0] = u.pos[0] + dirX(u.heading) * .52;
    ribbon.pos[1] = u.pos[1] + .75;
    ribbon.pos[2] = u.pos[2] + dirZ(u.heading) * .52;
    ribbon.heading = u.heading;
  } else if (ribbon.act === "fed") {
    ribbon.pos[0] = b.pos[0] + dirX(b.heading) * .67;
    ribbon.pos[1] = b.pos[1] + .64 * b.size;
    ribbon.pos[2] = b.pos[2] + dirZ(b.heading) * .67;
    ribbon.heading = b.heading;
  }
  let point: V3 | null = null, act = "off";
  if (w.state.phase === "boss" && (b.act === "test" || b.act === "ride")) {
    const next = ROWS.findIndex((_z, i) => i < b.stage && bit(wrong(b), i));
    act = next >= 0 ? "switch" : "follow";
    point = next >= 0 ? lever(b, next).pos : b.act === "test" ? get(b, "parcel").pos : b.pos;
  } else if (b.act === "ribbon") {
    act = ribbon.act === "loose" ? "take" : "feed";
    point = ribbon.act === "loose" ? ribbon.pos : b.pos;
  }
  if (point) {
    cue.pos[0] = point[0];
    cue.pos[1] = .08;
    cue.pos[2] = point[2];
  }
  change(cue, act);
}

function resetCargo(b: Boss, speed: number, delay: number): void {
  b.x.line = b.x.distance = b.x.passed = 0;
  b.x.reject = -1;
  b.x.speed = speed;
  b.x.pause = delay;
}
function parcel(w: World, b: Boss, delay = .9, announce = true): void {
  go(b, "test");
  resetCargo(b, 5.55, delay);
  change(get(b, "parcel"), "test");
  for (const bin of b.parts!.filter((q) => q.id === "bin")) change(bin, "ready");
  on(layoutOf(b).tracks[0], get(b, "parcel").pos, 0, .52);
  if (announce) tell(w, "parcel", START);
}
function ride(b: Boss): void {
  go(b, "ride");
  resetCargo(b, b.stage === 1 ? 6.4 : 6.9, .74);
  b.x.entryX = b.pos[0];
  b.x.entryZ = b.pos[2];
}
function advance(b: Boss): "roll" | "reject" | "arrive" {
  const i = b.x.line;
  if (i === 0) b.x.line = routeIndex(0, bit(b.x.chosen, 0));
  else if (i % 2 === 1) b.x.line++;
  else {
    const row = Math.floor((i - 1) / 4), side = Math.floor(((i - 1) % 4) / 2);
    if (side !== bit(b.x.want, row)) {
      b.x.reject = row;
      return "reject";
    }
    b.x.passed = row + 1;
    if (row + 1 === b.stage) return "arrive";
    b.x.line = routeIndex(row + 1, bit(b.x.chosen, row + 1));
  }
  b.x.distance = 0;
  return "roll";
}

function cargo(w: World, b: Boss): void {
  const live = b.act === "ride", sample = get(b, "parcel"), map = layoutOf(b);
  const p = live ? b : sample;
  if (b.x.reject >= 0) {
    b.x.pause = Math.max(0, b.x.pause - STEP);
    if (b.x.pause > 0 || bit(wrong(b), b.x.reject)) return;
    for (const bin of b.parts!.filter((q) => q.id === "bin")) change(bin, "ready");
    if (live) ride(b);
    else parcel(w, b, .52);
    return;
  }
  if (b.x.pause > 0) {
    b.x.pause = Math.max(0, b.x.pause - STEP);
    if (live) {
      const f = 1 - b.x.pause / .74;
      p.pos[0] = mix(b.x.entryX, START[0], f);
      p.pos[2] = mix(b.x.entryZ, START[2], f);
      p.heading = turnTo(p.heading, 0, 12 * STEP);
    }
    return;
  }
  const line = map.tracks[b.x.line];
  b.x.distance = Math.min(line.len, b.x.distance + b.x.speed * STEP);
  on(line, p.pos, b.x.distance, live ? (line.cross && line.dx > 0 ? .105 : .06) : (line.cross && line.dx > 0 ? .565 : .52));
  p.heading = turnTo(p.heading, line.heading, 16 * STEP);
  if (b.x.distance < line.len) return;
  const result = advance(b);
  if (result === "roll") return;
  if (result === "reject") {
    b.x.pause = .85;
    if (!live) change(sample, "reject");
    const bin = b.parts!.find((q) => q.id === "bin" && flatDist(q.pos, line.to) < .1)!;
    change(bin, "reject");
    tell(w, "reject", bin.pos);
    return;
  }
  if (live) {
    change(get(b, "box"), "seal");
    go(b, "pack", .7);
    tell(w, "seat", map.box);
  } else {
    change(sample, "done");
    tell(w, "pass", map.box);
    if (b.stage === 3 && !b.x.ribbon) {
      change(get(b, "ribbon"), "loose");
      go(b, "ribbon");
    } else ride(b);
  }
}

function reset(b: Boss, want: number): void {
  b.x.want = want;
  b.x.chosen = want ^ mask(b.stage);
  b.x.line = b.x.distance = b.x.passed = b.x.pause = b.x.ribbon = b.x.bow = b.x.speed = 0;
  b.x.reject = -1;
  b.x.ride = -1;
  b.x.kickUntil = 0;
  arrange(b);
}
function transport(w: World, b: Boss): void {
  if (w.state.phase !== "boss" || b.act === "pack" || b.act === "bow" || OFF.has(b.act)) return;
  const u = active(w), { tracks } = layoutOf(b);
  if (u.act === "squashed" || u.act === "turned" || u.act === "grab" || u.carries !== undefined || u.pos[1] > HOVER + .25) return;
  const previous = b.x.ride;
  let best = .95, index = -1;
  for (const [i, line] of tracks.entries()) {
    if (b.parts![i].act === "idle") continue;
    const dx = u.pos[0] - line.from[0], dz = u.pos[2] - line.from[2];
    const ahead = dx * line.dx + dz * line.dz;
    if (ahead < -.12 || ahead > line.len + .12) continue;
    const aside = Math.abs(dx * line.dz - dz * line.dx);
    if (aside > BELT_W * .48 || aside + (i === previous ? 0 : .17) >= best) continue;
    best = aside + (i === previous ? 0 : .17);
    index = i;
  }
  b.x.ride = index;
  if (index < 0) return;
  const line = tracks[index];
  u.pos[0] += line.dx * 1.32 * STEP;
  u.pos[2] += line.dz * 1.32 * STEP;
  pushOut(w.ground, u.pos, HERO.r);
}

function playing(w: World): boolean {
  const b = boss(w);
  return w.state.phase === "boss" && (b.act === "test" || b.act === "ride");
}
function nearLever(w: World, range = REACH): number {
  const b = boss(w), u = active(w);
  if (u.carries !== undefined || u.act === "squashed" || u.act === "turned" || w.state.time < b.x.cool) return -1;
  return ROWS.findIndex((_z, i) => i < b.stage && flatDist(u.pos, lever(b, i).pos) <= range);
}
function kickLever(w: World, b: Boss, row: number): void {
  b.x.chosen ^= 1 << row;
  b.x.cool = w.state.time + .30;
  b.x.kickUntil = 0;
  const u = active(w), p = lever(b, row);
  u.heading = headingOf(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]);
  setAct(u, "kick", .33);
  tell(w, "lever", p.pos);
}
function ribbonTarget(b: Boss): V3 {
  const ribbon = get(b, "ribbon");
  return ribbon.act === "loose" ? ribbon.pos : b.pos;
}
const body = makeBulk(0, R);
const solids = [body];

export const bella: BossRules = {
  intro: 5.2,
  progress: ["lever", "pass", "ribbon", "feed", "seat", "full"],
  create(w, stage) {
    const b: Boss = {
      id: "bella", pos: at(WAIT), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 1.05, size: 1, solid: 0,
      x: { demo: 0, cool: 0, packed: stage - 1, entryX: WAIT[0], entryZ: WAIT[2] },
    };
    reset(b, Math.floor(w.rnd() * (1 << stage)));
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    b.x.chosen = b.x.want ^ mask(b.stage);
    parcel(w, b, .9, !w.state.brief);
  },
  action: {
    active: playing,
    marked(w) {
      const b = boss(w), row = nearLever(w);
      return row < 0 ? null : -2 - leverIndex(b, row);
    },
    press(w) {
      const b = boss(w), row = nearLever(w);
      if (row >= 0) {
        kickLever(w, b, row);
        return;
      }
      const approach = nearLever(w, REACH + 1.2), u = active(w);
      if (approach < 0 || w.stick === null) return;
      const p = lever(b, approach).pos;
      if (Math.cos(w.stick - headingOf(p[0] - u.pos[0], p[2] - u.pos[2])) < .72) return;
      b.x.kickUntil = w.state.time + HERO.buffer;
      b.x.kickWho = u.id;
      b.x.kickRow = approach;
    },
  },
  step(w) {
    const b = boss(w), phase = w.state.phase;
    b.t += STEP;
    for (const p of b.parts!) if (p.id !== "belt" && p.id !== "cross") p.t += STEP;
    if (phase === "bossIntro") {
      if (!w.state.brief && w.state.phaseT >= .88 && !b.x.demo) {
        parcel(w, b, .15);
        b.x.demo = 1;
      }
      if (b.x.demo && b.x.reject < 0) cargo(w, b);
    } else if (phase === "boss") {
      if (playing(w) && w.state.time < b.x.kickUntil && active(w).id === b.x.kickWho && nearLever(w) === b.x.kickRow) {
        kickLever(w, b, b.x.kickRow);
      }
      if (b.act === "enter") {
        const f = clamp(b.t / b.dur, 0, 1);
        b.pos[0] = mix(b.x.entryX, WAIT[0], f);
        b.pos[1] = Math.sin(Math.PI * f) * .18;
        b.pos[2] = mix(b.x.entryZ, WAIT[2], f);
        b.size = mix(.76, 1, f);
        if (f >= 1) parcel(w, b);
      } else if (b.act === "test" || b.act === "ride") cargo(w, b);
      else if (b.act === "pack") {
        b.heading = turnTo(b.heading, Math.PI, 6 * STEP);
        b.size = mix(1, .75, clamp(b.t / b.dur, 0, 1));
        b.pos[1] = .06;
        if (b.t >= b.dur) {
          change(get(b, "box"), "closed");
          change(get(b, "parcel"), "off");
          go(b, "bow", .9);
          tell(w, "bow");
        }
      } else if (b.act === "bow") {
        b.heading = turnTo(b.heading, Math.PI, 6 * STEP);
        b.x.bow = clamp(b.t / b.dur, 0, 1);
        b.pos[1] = Math.sin(Math.PI * b.x.bow) * .38;
        if (b.t >= b.dur) {
          b.x.packed = b.stage;
          if (b.stage < 3) {
            b.x.entryX = b.pos[0];
            b.x.entryZ = b.pos[2];
            b.stage++;
            reset(b, Math.floor(w.rnd() * (1 << b.stage)));
            go(b, "enter", 1.48);
          } else {
            b.pos[2] += 1.52;
            b.pos[1] = 0;
            go(b, "dizzy", 16 + w.tune.dizzyMore);
            say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
            tell(w, "full");
          }
        }
      } else if (b.act === "carried") b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
      else if (b.act === "jailed" && b.t >= b.dur) win(w);
      transport(w, b);
    }
    display(b, w);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (b.act !== "ride" && b.act !== "ribbon" && b.act !== "dizzy") return [];
    body.x = b.pos[0];
    body.z = b.pos[2];
    return solids;
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) <= reach) return BOSS;
    if (b.act !== "ribbon") return null;
    const p = ribbonTarget(b);
    return hyp(x - p[0], z - p[2]) <= Math.min(reach, 2.2) ? target(b, "ribbon") : null;
  },
  posOf(w, id) {
    const b = boss(w);
    if (id === BOSS) return b.pos;
    const p = b.parts![-2 - id];
    return p?.id === "ribbon" ? ribbonTarget(b) : p?.pos ?? b.pos;
  },
  pull(w, id) {
    const b = boss(w);
    if (b.act !== "ribbon" || id !== target(b, "ribbon")) return false;
    const r = get(b, "ribbon");
    if (r.act === "loose") {
      change(r, "held");
      tell(w, "ribbon", r.pos);
    } else {
      b.x.ribbon = 1;
      change(r, "fed");
      tell(w, "feed");
      ride(b);
    }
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
    b.size = .75;
    go(b, "dizzy", 16 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    const cue = get(b, "guide");
    if (cue.act === "off") return null;
    return { hint: "bella-" + cue.act, at: cue.pos, first: cue.act !== "follow" };
  },
};
