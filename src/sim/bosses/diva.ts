/** Rustling leaves, a real line of little birds, and a conductor who uses the stick. */
import { HOVER, STEP, type Boss, type TrailDot as Part, type V3 } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp, mix, turnTo } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const STAGE: V3 = [0, 0, -9];
const LEAVES: V3[] = [
  [-6.8, 0, 4.4], [6.8, 0, 4.4], [-7.7, 0, -.4], [7.7, 0, -.4],
  [-3.4, 0, 5.4], [3.4, 0, 5.4], [-8.5, 0, -4], [8.5, 0, -4],
];
const PERCHES: V3[] = [[-4.4, 0, -5.1], [0, 0, -5.1], [4.4, 0, -5.1]];
const STEPS: V3[] = [[-2.45, .04, -.45], [2.45, .04, -.45]];
const TOTALS = [4, 6, 8], PEEK = .28, REVEAL = 1.72, LAND = 1.81, BEAT = 1.30;
const R = .95, SMALL = .49;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const boss = (w: World) => w.state.boss!;
const part = (id: string, pos: V3, act: string, heading = Math.PI): Part => ({ id, pos: at(pos), act, t: 0, dur: 0, heading });
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const change = (p: Part, act: string, dur = 0) => { if (p.act !== act) Object.assign(p, { act, t: 0, dur }); };
const get = (b: Boss, id: string) => b.parts!.find((p) => p.id === id)!;
const kind = (p: Part) => Number(p.id.at(-1));
const leaf = (b: Boss, i: number) => b.parts![b.x.total + i];
const stepsOf = (b: Boss) => b.parts!.filter((p) => p.id === "beat");
const here = (p: Part, q: V3, y: number) => {
  p.pos[0] = q[0];
  p.pos[1] = y;
  p.pos[2] = q[2];
};

function arrange(b: Boss, shift: number): void {
  const crests = b.stage === 1 ? [0, 2] : [0, 1, 2];
  const leaves = LEAVES.slice(0, TOTALS[b.stage - 1]).map((p, i) => part("leaf" + crests[(i + shift) % crests.length], p, "rustle"));
  b.parts = [
    ...leaves.map((p) => part("bird" + kind(p), [p.pos[0], .48, p.pos[2]], "hidden")),
    ...leaves,
    ...crests.map((i) => part("perch" + i, PERCHES[i], "empty")),
    ...STEPS.map((p) => part("beat", p, "off")),
    part("pulse", STAGE, "off"),
    part("guide", STAGE, "off"),
  ];
  b.x.total = leaves.length;
  b.x.order = b.x.perched = b.x.follow = b.x.beat = b.x.swell = 0;
  b.x.beats = b.stage + 1;
  b.x.firstBeat = shift % 2;
  b.x.scareAt = -1;
  b.x.flareAfter = 8;
  b.x.cool = 0;
}
function opening(w: World, b: Boss): void {
  const shift = Math.floor(w.rnd() * (b.stage === 1 ? 2 : 3));
  arrange(b, shift);
  go(b, "listen");
}

function moveBird(w: World, p: Part, to: V3, speed: number, until: number): void {
  const x = to[0] - p.pos[0], z = to[2] - p.pos[2], d = hyp(x, z);
  if (d <= until || d <= .001) return;
  p.heading = turnTo(p.heading, headingOf(x, z), 13 * STEP);
  const step = Math.min(speed * STEP, d - until) / d;
  p.pos[0] += x * step;
  p.pos[2] += z * step;
  pushOut(w.ground, p.pos, .29);
}
function seatBirds(w: World, birds: Part[]): number[] {
  const perched = [0, 0, 0];
  for (const p of birds) if (p.act === "seated" || p.act === "sing") perched[kind(p)]++;
  const seat = [0, 0, 0];
  for (const p of birds) {
    if (p.act !== "seated" && p.act !== "sing") continue;
    const crest = kind(p), home = PERCHES[crest], place = seat[crest]++;
    const row: V3 = [home[0] + (place - (perched[crest] - 1) / 2) * .79, .67, home[2]];
    moveBird(w, p, row, 4.5, .035);
    p.pos[1] = Math.min(.67, p.pos[1] + 1.2 * STEP);
    if (flatDist(p.pos, row) < .25) p.heading = turnTo(p.heading, Math.PI, 8 * STEP);
  }
  return perched;
}

function flock(w: World, b: Boss, leader: Body, lesson = false): void {
  const total = lesson ? 1 : b.x.total;
  const birds = b.parts!.slice(0, total);
  const waiting = [0, 0, 0];
  for (const [i, p] of birds.entries()) {
    if (p.act === "hidden" && flatDist(p.pos, leader.pos) <= REVEAL) {
      change(p, "peek", PEEK);
      change(leaf(b, i), "spent");
      tell(w, "peek", p.pos);
    } else if (p.act === "peek" && p.t >= p.dur) {
      if (flatDist(p.pos, leader.pos) < 3.1) {
        change(p, "follow");
        b.x["birdOrder" + i] = ++b.x.order;
        tell(w, "join", p.pos);
      } else {
        change(p, "hidden");
        change(leaf(b, i), "rustle");
      }
    } else if (p.act === "spooked") {
      if (p.t < .34) {
        p.pos[0] += dirX(p.heading) * 2.3 * STEP;
        p.pos[2] += dirZ(p.heading) * 2.3 * STEP;
        pushOut(w.ground, p.pos, .29);
      } else if (p.t >= .62 && flatDist(p.pos, leader.pos) <= REVEAL + .22) {
        change(p, "follow");
        b.x["birdOrder" + i] = ++b.x.order;
        tell(w, "join", p.pos);
      }
    }
  }

  let head = leader.pos;
  const line = birds.map((p, i) => ({ p, i })).filter(({ p }) => p.act === "follow");
  line.sort((a, c) => b.x["birdOrder" + a.i] - b.x["birdOrder" + c.i]);
  let tail = 0;
  for (const { p } of line) {
    const crest = kind(p), home = PERCHES[crest];
    moveBird(w, p, head, 8, head === leader.pos ? 1.12 : .83);
    p.pos[1] = .48;
    if (flatDist(p.pos, home) <= LAND && flatDist(leader.pos, home) <= 3.1) {
      change(p, "seated");
      tell(w, "perch", p.pos);
    } else {
      head = p.pos;
      tail++;
      waiting[crest]++;
    }
  }

  const perched = seatBirds(w, birds);
  for (const p of b.parts!) {
    if (!p.id.startsWith("perch")) continue;
    const crest = kind(p);
    change(p, perched[crest] ? "filled" : waiting[crest] ? "wait" : "empty");
  }
  if (!lesson) {
    b.x.perched = perched[0] + perched[1] + perched[2];
    b.x.follow = tail;
  }
}

function frighten(w: World, p: Part, from: V3): void {
  p.heading = headingOf(p.pos[0] - from[0], p.pos[2] - from[2]);
  change(p, "spooked");
  tell(w, "spook", p.pos);
}
function flourish(w: World, b: Boss): void {
  const pulse = get(b, "pulse"), leader = active(w).pos;
  if (pulse.act === "spook") {
    pulse.dur = 2.3 + Math.min(1.6, pulse.t * 3.5);
    if (pulse.t >= .46) change(pulse, "off");
    return;
  }
  if (pulse.act === "warn") {
    if (pulse.t < 1.46) return;
    const p = b.parts![b.x.scareAt];
    if (p.act === "follow" && flatDist(p.pos, pulse.pos) <= pulse.dur) frighten(w, p, b.pos);
    go(b, "listen");
    b.x.flareAfter = w.state.phaseT + (b.stage === 3 ? 7.4 : 9.2);
    change(pulse, "spook", 2.3);
    return;
  }
  if (b.stage === 1 || w.state.phaseT < b.x.flareAfter) return;
  let lag = 4.2, pick = -1;
  for (let i = 0; i < b.x.total; i++) {
    const p = b.parts![i], d = flatDist(p.pos, leader);
    if (p.act !== "follow" || d <= lag) continue;
    lag = d;
    pick = i;
  }
  if (pick < 0) return;
  b.x.scareAt = pick;
  here(pulse, b.parts![pick].pos, .08);
  change(pulse, "warn", 2.3);
  go(b, "flare");
  tell(w, "warn", pulse.pos);
}

const beatAt = (b: Boss) => (b.x.firstBeat + b.x.beat) % 2;
function conduct(w: World, b: Boss): void {
  const hero = active(w);
  const pads = stepsOf(b);
  const expected = beatAt(b), aimed = pads[expected];
  if (flatDist(aimed.pos, hero.pos) < BEAT && hero.pos[1] < HOVER + .24 &&
      hyp(hero.mind.vx, hero.mind.vz) >= .8 && hero.act === "move") {
    b.x.beat++;
    tell(w, "beat", aimed.pos);
    if (b.x.beat === b.x.beats) {
      for (const p of b.parts!) if (p.act === "seated" || p.id.startsWith("perch")) change(p, "sing");
      for (const p of pads) change(p, "done");
      go(b, "sing", b.stage === 3 ? 2.15 : 1.45);
      tell(w, "sing");
      return;
    }
  }
  for (const [i, p] of pads.entries()) change(p, i === beatAt(b) ? "next" : b.x.beat ? "done" : "off");
}
function chorus(w: World, b: Boss): void {
  const f = clamp(b.t / b.dur, 0, 1);
  b.x.swell = Math.sin(f * Math.PI * .87);
  if (b.stage === 3 && f >= .24) {
    if (b.x.curtain === 0) tell(w, "curtain");
    b.x.curtain = clamp((f - .23) / .66, 0, 1);
  }
  if (f < 1) return;
  b.x.rounds = b.stage;
  if (b.stage === 3) {
    go(b, "surrender", 1.08);
  } else {
    b.stage++;
    opening(w, b);
    b.x.flareAfter = w.state.phaseT + 8;
  }
}

function guide(w: World, b: Boss): void {
  const cue = get(b, "guide"), a = active(w).pos;
  if (b.act === "conduct") {
    const p = stepsOf(b)[beatAt(b)];
    here(cue, p.pos, .06);
    change(cue, "beat");
  } else if (b.act === "listen" || b.act === "flare") {
    let next: Part | undefined, d = Infinity;
    const lead = b.x.follow > 0;
    const birds = b.parts!.slice(0, b.x.total);
    for (const p of birds) {
      if (lead ? p.act !== "follow" : p.act !== "hidden" && p.act !== "peek" && p.act !== "spooked") continue;
      const point = lead ? PERCHES[kind(p)] : p.pos;
      const near = flatDist(point, a);
      if (near >= d) continue;
      d = near;
      next = p;
    }
    if (next) {
      here(cue, lead ? PERCHES[kind(next)] : next.pos, .06);
      change(cue, lead ? "perch" : next.act === "spooked" ? "lost" : "leaf");
    } else change(cue, "off");
  } else change(cue, "off");
}

const body = makeBulk(0, R);
const bulks = [body];

export const diva: BossRules = {
  intro: 5.6,
  progress: ["peek", "join", "perch", "beat", "sing", "full"],
  create(w, stage) {
    const b: Boss = {
      id: "diva", pos: at(STAGE), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 1.1, size: 1, solid: 0,
      x: { demo: 0, rounds: stage - 1, curtain: 0 },
    };
    arrange(b, Math.floor(w.rnd() * (stage === 1 ? 2 : 3)));
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    opening(w, b);
  },
  across(w) {
    const b = boss(w), p = b.parts![0];
    if (w.state.phase !== "bossIntro" || w.state.brief) return null;
    return p.act === "hidden" || p.act === "peek" ? leaf(b, 0).pos : PERCHES[kind(p)];
  },
  action: {
    active: (w) => w.state.phase === "boss" && !LIMP.has(boss(w).act),
    marked: () => null,
    press(w) {
      const b = boss(w), a = active(w);
      if ((b.act !== "listen" && b.act !== "flare") || w.state.time < b.x.cool ||
          a.carries !== undefined || a.act === "squashed" || a.act === "turned") return;
      b.x.cool = w.state.time + .6;
      setAct(a, "kick", .28);
      let nearest: Part | undefined, close = 3.25;
      for (let i = 0; i < b.x.total; i++) {
        const p = b.parts![i], d = flatDist(p.pos, a.pos);
        if (p.act !== "follow" || d >= close) continue;
        nearest = p;
        close = d;
      }
      if (nearest) frighten(w, nearest, a.pos);
    },
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (w.state.phase === "bossIntro") {
      const mate = partnerOf(w);
      if (!w.state.brief && mate) {
        b.x.demo = 1;
        flock(w, b, mate, true);
      }
      return;
    }
    if (w.state.phase !== "boss") return;
    if (b.act === "listen" || b.act === "flare") {
      flock(w, b, active(w));
      if (b.x.perched === b.x.total) {
        change(get(b, "pulse"), "off");
        go(b, "conduct");
        conduct(w, b);
      } else flourish(w, b);
    } else if (b.act === "conduct" || b.act === "sing") {
      seatBirds(w, b.parts!.slice(0, b.x.total));
      if (b.act === "conduct") conduct(w, b);
      else chorus(w, b);
    }
    else if (b.act === "surrender") {
      const f = clamp(b.t / b.dur, 0, 1);
      b.pos[1] = Math.sin(Math.PI * f) * .23;
      b.pos[2] = mix(STAGE[2], -6.7, f);
      b.size = mix(1, .83, f);
      if (f >= 1) {
        go(b, "dizzy", 18 + w.tune.dizzyMore);
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
    } else if (b.act === "carried") b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
    else if (b.act === "jailed" && b.t >= b.dur) win(w);
    guide(w, b);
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
    const b = boss(w);
    b.size = .83;
    go(b, "dizzy", 18 + w.tune.dizzyMore);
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
    return cue.act === "off" ? null : { hint: "diva-" + cue.act, at: cue.pos, first: true };
  },
};
