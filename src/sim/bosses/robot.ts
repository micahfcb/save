/**
 * The Lava Robot. A wind-up toy of printed tin with a stove in his belly and a volcano on his head.
 * He shoots lava along a marked lane. A raised wall of card catches it, and it cools into a dark lump on the wall.
 * Kick the lump, and it flies back at him. A kick at the robot himself only clangs.
 *
 * SIZE. 4 m high, `pos` between his feet, `heading` out of his face. Size 0.44 when he is carried.
 * He walks only on the jail side of the walls, so whoever stands at a ring is behind its wall.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   rise 1.6     gets up (intro)
 *   show 7.2     the whole trick on himself, nobody can be hurt (intro). See SHOW for the moments
 *   stroll       walks along the strip and looks at the hero. The belly is empty
 *   load 1.9     stands, the belly fills. He waits up to 1.2 s longer when the player looks elsewhere
 *   aim          the lane on the ground follows the hero, and stops well before the shot
 *   shoot 0.5    the lava leaves the mouth at the start
 *   rest         out of breath, the belly is empty
 *   erupt        from stage 2: three high balls out of the volcano, over the walls. They leave at 0.45, 0.55 and 0.65 of the act
 *   hurt 1.2     a lump has met him, one more is needed
 *   stuck        his feet are in sprinkles. Twice in a row, then he shakes them off until he has shot once more: without a shot there is no lump
 *   dizzy        the spring has run down, he can be lifted. Then carried, flying, jailed, slip 1.2
 *
 * A WALL HOLDS ONE LUMP. A second shot at it burns lump and wall. After 10 s a new sheet lies there. Kick the lump off first, and the wall is clean.
 *
 * STAGES. 1: one shot at a time, one lump. 2: two lumps, and high balls after every second shot. 3: two lumps, two shots in a row, high balls.
 * Round 2: high balls from stage 1 on. Round 3: two shots in a row from stage 1 on.
 *
 * PARTS (boss.parts), always nine: "shot", "high1", "high2", "high3", and "lump1" to "lump5", one for each wall in the order of `props`.
 * Ids in `target` and events: -2 to -10. `pos` is the middle of the lump.
 *   shot, high   "none", "fly"
 *   lump         "none", "hot" 1.3 (sticks to the wall and glows), "ready" (dark, can be kicked), "back" (on its way to him), "burnt" 10
 * The wall itself: `PropState.lava` 0 clean, 1 a lump, 2 burned, and `cool` 0 to 1 while the lump gets dark.
 *
 * X
 *   lava     0 empty to 1 full: the glass of the stove in his belly
 *   wound    1 to 0: the spring. 0 is dizzy
 *   hits     lumps that met him in this stage. need: so many until he is dizzy
 *   m0       id of the warning of the lane. m1 m2 m3: those of the high balls. 0 none
 *   (own memory of the rules: glue, glued, turn, again, from, burnt, seen, sway, side, fromX, fromZ, gx, gz)
 *
 * EVENTS { type: "boss", what }
 *   rise, show, load, shoot, stick, cool, burn, back (a lump was kicked), clang (a ball at the tin), hurt, belly (the lump went into the
 *   empty belly: one star), erupt, rock (a high ball lands), full (he is dizzy), wake, shut, slip, end. Every danger gives `warn`.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { cast, isFree, met, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { flip } from "../props.ts";
import { BALL } from "../tuning.ts";
import { sendHunter, win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { glide } from "./move.ts";

/** gx, gz: where it flies. fx, fz: where it started. wall: the lump that a shot will make, or -1. */
type Part = NonNullable<Boss["parts"]>[number] & { gx: number; gz: number; fx: number; fz: number; wall: number };
const LUMP = 4;
const NAMES = ["shot", "high1", "high2", "high3", "lump1", "lump2", "lump3", "lump4", "lump5"];
const idOf = (i: number) => -2 - i;

const R = 1.2;
const SMALL = 0.44;
const sizeOf = (stage: number) => 1 - 0.07 * (stage - 1);
/** The mouth at the moment of the shot, the top of the volcano, the glass of the stove. Before him and above the ground. */
const MOUTH = { out: 1.9, up: 2.1 };
const TOP = 3.95;
const GLASS = { out: 0.8, up: 1.15 };
/** Beside the middle of the wall, and how high. `r`: how near a kick has to come. */
const AT = { side: 1.15, up: 1.02, r: 1 };
const LANE = { w: 1.6, far: 24, past: 4, speed: 15, hit: 0.9, back: 17 };
/** Seconds until the belly is full. Before the second of two shots it is still half full, and the time is long enough to kick the first lump. */
const LOAD = 1.9;
/** So many bombs hold him between two shots. */
const STICKS = 2;
const REFILL = [1.5, 1.2, 1];
const HOT = 1.3;
const BURNT = 10;
const HIGH = { r: 1.9, leave: [0.45, 0.55, 0.65], fly: 1.3, up: 5, aside: 5.2 };
/** His strip: how far to each side, and where. */
const STRIP = { x: 9, z: -7.5 };
/** Moments of `show`. */
const SHOW = { shot: 1.6, stick: 2.1, dark: 3.4, drop: 3.9, roll: 4.2, foot: 5.6, dur: 7.2 };

type Plan = "shot" | "double" | "erupt";
const EASY: Plan[] = ["shot"];
const HIGHS: Plan[] = ["shot", "shot", "erupt"];
const TWICE: Plan[] = ["double", "erupt"];
const OFTEN: Plan[] = ["double", "double", "erupt"];
const PLANS: Plan[][][] = [[EASY, HIGHS, TWICE], [HIGHS, HIGHS, OFTEN], [OFTEN, OFTEN, OFTEN]];

const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts as Part[];
const lumps = (b: Boss) => parts(b).slice(LUMP);
const gone = (b: Boss) => ["dizzy", "carried", "flying", "jailed", "slip"].includes(b.act);
const early = (b: Boss) => b.act === "rise" || b.act === "show";

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function stroll(w: World, b: Boss): void {
  go(b, "stroll", w.tune.bossGap * 0.6);
  b.x.sway = w.rnd.range(-1, 1);
}
function load(w: World, b: Boss, dur: number): void {
  go(b, "load", dur - 0.25 * (w.state.setup.round - 1));
  b.x.from = b.x.lava;
  tell(w, "load");
}
function put(p: Part, x: number, y: number, z: number): void {
  p.pos[0] = x;
  p.pos[1] = y;
  p.pos[2] = z;
}
/** Ends everything that he has announced. Lumps on walls stay. */
function calm(w: World, b: Boss): void {
  for (const m of ["m0", "m1", "m2", "m3"]) {
    endWarning(w, b.x[m]);
    b.x[m] = 0;
  }
  for (const p of parts(b).slice(0, LUMP)) go(p, "none");
}

// --- Walls

const up = (w: World, i: number) => w.turnedOn[i];
/** Puts the lump to its place on wall i. */
function onWall(w: World, i: number, p: Part): void {
  const s = w.spec.props[i].solid!.on!;
  put(p, s.pos[0] + AT.side, AT.up, s.pos[2]);
}
function stick(w: World, b: Boss, i: number): void {
  const p = parts(b)[LUMP + i];
  const s = w.state.props[i];
  if (p.act === "hot" || p.act === "ready") {
    go(p, "burnt", BURNT);
    b.x.burnt = 1;
    s.lava = 2;
    s.cool = 0;
    tell(w, "burn", p.pos);
    if (up(w, i)) flip(w, i);
    return;
  }
  onWall(w, i, p);
  go(p, "hot", HOT);
  s.lava = 1;
  s.cool = 0;
  tell(w, "stick", p.pos);
}
function stepLumps(w: World, b: Boss): void {
  lumps(b).forEach((p, i) => {
    const s = w.state.props[i];
    if (p.act === "hot") {
      s.cool = Math.min(1, p.t / p.dur);
      if (p.t < p.dur) return;
      go(p, "ready");
      tell(w, "cool", p.pos);
    } else if (p.act === "burnt") {
      if (p.t < p.dur) return;
      go(p, "none");
      s.lava = 0;
    } else if (p.act === "back" && !early(b)) {
      const x = b.pos[0] + dirX(b.heading) * GLASS.out * b.size;
      const z = b.pos[2] + dirZ(b.heading) * GLASS.out * b.size;
      const dx = x - p.pos[0];
      const dz = z - p.pos[2];
      const d = hyp(dx, dz);
      const step = LANE.back * STEP;
      if (d > step + 0.3) {
        p.pos[0] += (dx / d) * step;
        p.pos[2] += (dz / d) * step;
        p.pos[1] += (GLASS.up - p.pos[1]) * Math.min(1, step / d);
        return;
      }
      go(p, "none");
      if (!gone(b)) meet(w, b);
    }
  });
}
/** A lump has met him. It counts whatever he does. */
function meet(w: World, b: Boss): void {
  b.x.hits++;
  b.x.glue = 0;
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 1 });
  if (b.x.lava < 0.15) {
    w.state.score.stars++;
    tell(w, "belly");
  }
  calm(w, b);
  b.x.again = 0;
  if (b.x.hits < b.x.need) {
    go(b, "hurt", 1.2);
    tell(w, "hurt");
    return;
  }
  pushOut(w.ground, b.pos, 0.8);
  go(b, "dizzy", 6 + w.tune.dizzyMore);
  say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  tell(w, "full");
}

// --- The lane

const mouth: V3 = [0, 0, 0];
function openMouth(b: Boss, d = 9): V3 {
  const out = Math.min(MOUTH.out, Math.max(0.6, d - 1)) * b.size;
  mouth[0] = b.pos[0] + dirX(b.heading) * out;
  mouth[1] = MOUTH.up * b.size;
  mouth[2] = b.pos[2] + dirZ(b.heading) * out;
  return mouth;
}
/** Where a shot along his heading would end: past the hero, or at the wall that is in the way. */
function point(w: World, b: Boss): void {
  const g = parts(b)[0];
  const p = bossPrey(w);
  const d = flatDist(p.pos, b.pos);
  const m = openMouth(b, d);
  const dx = dirX(b.heading);
  const dz = dirZ(b.heading);
  const want = Math.min(LANE.far, d + LANE.past);
  const free = cast(w.ground, m[0], m[2], dx, dz, want, 0.4, "ball");
  const prop = free < want && met.block ? met.block.prop : -1;
  g.wall = prop >= 0 && w.spec.props[prop].kind === "tab" ? prop : -1;
  put(g, m[0], m[1], m[2]);
  g.fx = m[0];
  g.fz = m[2];
  if (g.wall >= 0) {
    const s = w.spec.props[g.wall].solid!.on!;
    g.gx = s.pos[0] + AT.side;
    g.gz = s.pos[2];
  } else {
    g.gx = m[0] + dx * Math.max(1, free);
    g.gz = m[2] + dz * Math.max(1, free);
  }
  g.heading = headingOf(g.gx - m[0], g.gz - m[2]);
  const line = findWarning(w, b.x.m0);
  if (line?.shape.kind !== "line") return;
  line.pos[0] = m[0];
  line.pos[2] = m[2];
  line.shape.to[0] = g.gx;
  line.shape.to[2] = g.gz;
}
function aim(w: World, b: Boss): void {
  go(b, "aim", Math.max(1.3, w.tune.bossWarn));
  b.x.m0 = warnLine(w, openMouth(b), 0, 0, LANE.w, b.dur).id;
  point(w, b);
}
function stepShot(w: World, b: Boss): void {
  const g = parts(b)[0];
  if (g.act !== "fly") return;
  const dx = g.gx - g.pos[0];
  const dz = g.gz - g.pos[2];
  const d = hyp(dx, dz);
  const step = Math.min(d, LANE.speed * STEP);
  if (d > 1e-6) {
    g.pos[0] += (dx / d) * step;
    g.pos[2] += (dz / d) * step;
    g.pos[1] += ((g.wall >= 0 ? AT.up : 0.4) - g.pos[1]) * (step / d);
  }
  const line = findWarning(w, b.x.m0);
  for (const u of units(w)) if (u.side === "hero" && line && covers(line, u.pos[0], u.pos[2]) && hyp(u.pos[0] - g.pos[0], u.pos[2] - g.pos[2]) < LANE.hit) hitHero(w, u, "lava");
  if (d > step + 1e-6) return;
  endWarning(w, b.x.m0);
  b.x.m0 = 0;
  go(g, "none");
  if (g.wall >= 0 && up(w, g.wall)) stick(w, b, g.wall);
}

// --- High balls

/** One under the hero, and two beside him, so that the ways to him and away from the robot stay free. */
function erupt(w: World, b: Boss): void {
  const a = bossPrey(w);
  const hard = w.state.setup.round - 1;
  go(b, "erupt", 2.2 - 0.3 * hard + 0.5 * Math.max(0, w.tune.ease));
  tell(w, "erupt");
  const h = headingOf(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
  for (let i = 0; i < 3; i++) {
    const p = parts(b)[1 + i];
    const side = i === 0 ? 0 : i === 1 ? 1 : -1;
    const k = h + side * (Math.PI / 2 + w.rnd.range(-0.3, 0.3));
    p.gx = a.pos[0] + (side ? dirX(k) * HIGH.aside : 0);
    p.gz = a.pos[2] + (side ? dirZ(k) * HIGH.aside : 0);
    // Not where nobody can be, and not on a ring, so that the next wall stays a way out.
    if (side && (!isFree(w.ground, p.gx, p.gz, 0.6) || w.spec.props.some((q) => hyp(q.pos[0] - p.gx, q.pos[2] - p.gz) < HIGH.r + 0.8))) continue;
    go(p, "wait", b.dur * HIGH.leave[i]);
    b.x[`m${i + 1}`] = warnRing(w, p.gx, p.gz, HIGH.r, p.dur + HIGH.fly).id;
  }
}
function stepHigh(w: World, b: Boss): void {
  for (let i = 1; i <= 3; i++) {
    const p = parts(b)[i];
    if (p.act === "wait" && p.t >= p.dur) {
      p.fx = b.pos[0] + dirX(b.heading) * 0.1;
      p.fz = b.pos[2] + dirZ(b.heading) * 0.1;
      go(p, "fly", HIGH.fly);
    }
    if (p.act !== "fly") continue;
    const k = Math.min(1, p.t / p.dur);
    put(p, p.fx + (p.gx - p.fx) * k, TOP * b.size * (1 - k) + HIGH.up * 4 * k * (1 - k), p.fz + (p.gz - p.fz) * k);
    if (k < 1) continue;
    const ring = findWarning(w, b.x[`m${i}`]);
    for (const u of units(w)) if (u.side === "hero" && ring && covers(ring, u.pos[0], u.pos[2])) hitHero(w, u, "rock");
    endWarning(w, b.x[`m${i}`]);
    b.x[`m${i}`] = 0;
    go(p, "none");
    tell(w, "rock", p.pos);
  }
}

/** Is he in the picture? */
function seen(w: World, b: Boss): boolean {
  const a = active(w);
  return Math.abs(wrap(headingOf(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]) - w.camera)) < 0.7;
}
const look = (b: Boss, w: World, rate: number) => {
  const p = bossPrey(w);
  b.heading = turnTo(b.heading, headingOf(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]), rate * STEP);
};

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    b.size = Math.min(1, b.t / b.dur) * sizeOf(b.stage);
    if (b.t < b.dur) return;
    go(b, "show", SHOW.dur);
    tell(w, "show");
  },
  show(w, b) {
    // He shoots at a wall, the lump drops off and rolls against his own foot. Nobody can be hurt.
    const g = parts(b)[0];
    const l = parts(b)[LUMP];
    const s = w.state.props[0];
    const on = w.spec.props[0].solid!.on!;
    b.heading = turnTo(b.heading, headingOf(on.pos[0] + AT.side - b.pos[0], on.pos[2] - b.pos[2]), 3 * STEP);
    b.x.lava = b.t < SHOW.shot ? b.t / SHOW.shot : Math.max(0, 1 - (b.t - SHOW.shot) / 0.4);
    const now = (t: number) => b.t >= t && b.t - STEP < t;
    if (now(SHOW.shot)) {
      const m = openMouth(b);
      put(g, m[0], m[1], m[2]);
      g.fx = m[0];
      g.fz = m[2];
      go(g, "fly", SHOW.stick - SHOW.shot);
      tell(w, "shoot");
    }
    if (g.act === "fly") {
      const k = Math.min(1, g.t / g.dur);
      put(g, g.fx + (on.pos[0] + AT.side - g.fx) * k, MOUTH.up * b.size + (AT.up - MOUTH.up * b.size) * k, g.fz + (on.pos[2] - g.fz) * k);
    }
    if (now(SHOW.stick)) {
      go(g, "none");
      stick(w, b, 0);
    }
    if (now(SHOW.drop)) {
      go(l, "back");
      s.lava = 0;
      s.cool = 0;
      l.fx = l.pos[0];
      l.fz = l.pos[2];
      tell(w, "back", l.pos);
    }
    if (l.act === "back") {
      const down = clamp((b.t - SHOW.drop) / (SHOW.roll - SHOW.drop), 0, 1);
      const k = clamp((b.t - SHOW.roll) / (SHOW.foot - SHOW.roll), 0, 1);
      // It drops on the hero's side and rolls round the end of the wall, so it can be seen all the way.
      const z0 = on.pos[2] + 0.75;
      const x1 = on.pos[0] + w.spec.props[0].solid!.w / 2 + 0.75;
      const x2 = b.pos[0] + dirX(b.heading) * 1.4;
      const z2 = b.pos[2] + dirZ(b.heading) * 1.4;
      const first = x1 - l.fx;
      const way = k * (first + hyp(x2 - x1, z2 - z0));
      const part = Math.max(0, way - first) / hyp(x2 - x1, z2 - z0);
      put(l, way < first ? l.fx + way : x1 + (x2 - x1) * part, AT.up + (0.56 - AT.up) * down * down, l.fz + (z0 - l.fz) * down + (z2 - z0) * part);
    }
    if (now(SHOW.foot)) {
      go(l, "none");
      tell(w, "hurt");
    }
    if (b.t >= b.dur) stroll(w, b);
  },
  stroll(w, b) {
    const a = active(w);
    const far = a.pos[2] - STRIP.z;
    // Before the hero, a little to one side. When the hero comes near, he steps away along the strip.
    const x = far > 5 ? a.pos[0] + b.x.sway * 0.25 * far : a.pos[0] + (b.pos[0] >= a.pos[0] ? 6 : -6);
    glide(w, b, clamp(x, -STRIP.x, STRIP.x), STRIP.z, 3, 0.3, R);
    look(b, w, 2.2);
    if (b.t < b.dur || w.state.phase !== "boss" || a.act === "squashed" || w.state.warnings.length) return;
    const list = PLANS[w.state.setup.round - 1][b.stage - 1];
    const plan = list[b.x.turn++ % list.length];
    if (plan === "erupt") {
      if (seen(w, b) || b.t > b.dur + 3) erupt(w, b);
      else b.x.turn--;
      return;
    }
    // In round 1 he shoots only once after a lump was burned: more time for whoever is slow.
    b.x.again = plan === "double" && !(b.x.burnt && w.state.setup.round === 1) ? 1 : 0;
    b.x.burnt = 0;
    load(w, b, LOAD);
  },
  load(w, b) {
    b.x.lava = Math.min(1, b.x.from + ((1 - b.x.from) * b.t) / b.dur);
    look(b, w, 2.2);
    // Full, and he waits a moment until the player looks at him.
    if (b.t >= b.dur && (seen(w, b) || b.t > b.dur + 1.2)) aim(w, b);
  },
  aim(w, b) {
    b.x.lava = 1;
    if (b.dur - b.t > w.tune.commit + 0.1) {
      look(b, w, 4);
      point(w, b);
    }
    if (b.t < b.dur) return;
    go(b, "shoot", 0.5);
    b.x.glued = 0;
    go(parts(b)[0], "fly");
    tell(w, "shoot");
  },
  shoot(w, b) {
    b.x.lava = b.x.again ? Math.max(0.5, 1 - b.t) : Math.max(0, 1 - b.t / 0.4);
    if (b.t < b.dur || parts(b)[0].act !== "none") return;
    if (b.x.again) {
      b.x.again = 0;
      load(w, b, REFILL[w.state.setup.round - 1]);
    } else go(b, "rest", w.tune.bossRest + 1);
  },
  rest(w, b) {
    if (b.t >= b.dur) stroll(w, b);
  },
  erupt(w, b) {
    look(b, w, 1);
    if (b.t >= b.dur) stroll(w, b);
  },
  hurt(w, b) {
    b.x.lava = 0;
    if (b.t >= b.dur) stroll(w, b);
  },
  stuck(w, b) {
    if (b.x.glue <= 0) go(b, "rest", 0.6);
  },
  dizzy(w, b) {
    b.x.lava = 0;
    b.size += (SMALL - b.size) * Math.min(1, STEP * 8);
    if (b.t < b.dur) return;
    // He winds himself up again, and one lump less is missing next time.
    b.size = sizeOf(b.stage);
    b.x.hits = b.x.need - 1;
    tell(w, "wake");
    stroll(w, b);
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t < b.dur) return;
    if (b.stage >= 3) {
      if (w.state.phase !== "won") win(w);
      return;
    }
    b.stage++;
    b.x.turn = 0;
    b.x.hits = 0;
    b.x.need = 2;
    b.x.fromX = b.pos[0];
    b.x.fromZ = b.pos[2];
    b.x.gx = clamp(active(w).pos[0], -6, 6);
    b.x.gz = STRIP.z;
    go(b, "slip", 1.2);
    tell(w, "slip");
  },
  slip(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fromX + (b.x.gx - b.x.fromX) * k;
    b.pos[2] = b.x.fromZ + (b.x.gz - b.x.fromZ) * k;
    look(b, w, 6);
    b.size = SMALL + (sizeOf(b.stage) - SMALL) * k;
    if (k < 1) return;
    stroll(w, b);
    for (let i = 0; i < FANS[b.stage - 1]; i++) sendHunter(w, FANS[b.stage - 1]);
  },
};

/** Grabbers beside him, by stage. A wall does not stop them. */
const FANS = [0, 1, 1];

const bodySpot = makeSpot(BOSS);
const lumpSpots = [0, 1, 2, 3, 4].map((i) => makeSpot(idOf(LUMP + i)));
const some: Spot[] = [];
const body = makeBulk(0, R + 0.4);
const solid: Bulk[] = [];

/** The wall that is best to hide behind now: the nearest one, and rather one that is up. -1 none. */
function cover(w: World, b: Boss): number {
  const a = active(w);
  let best = Infinity;
  let found = -1;
  w.spec.props.forEach((p, i) => {
    const l = parts(b)[LUMP + i].act;
    if (l === "burnt" || l === "hot") return;
    const d = flatDist(p.pos, a.pos) + (up(w, i) ? 0 : 2);
    if (d >= best) return;
    best = d;
    found = i;
  });
  return found;
}

export const robot: BossRules = {
  intro: 1.6 + SHOW.dur,
  create(w, stage) {
    const p = w.spec.bossStart;
    const list: Part[] = NAMES.map((id) => ({ id, pos: [p[0], 0, p[2]], heading: Math.PI, act: "none", t: 0, dur: 0, gx: 0, gz: 0, fx: 0, fz: 0, wall: -1 }));
    w.spec.props.forEach((q, i) => {
      // As at the start: two walls stand, the others lie flat.
      if (w.turnedOn[i] !== !!q.start) flip(w, i);
      w.state.props[i].lava = 0;
      w.state.props[i].cool = 0;
    });
    return {
      id: "robot", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "rise", t: 0, dur: 1.6, size: 0, solid: 0, parts: list,
      x: { lava: 0, wound: 1, hits: 0, need: stage === 1 ? 1 : 2, m0: 0, m1: 0, m2: 0, m3: 0, glue: 0, glued: 0, turn: 0, again: 0, from: 0, burnt: 0, seen: 0, sway: 0, side: 1, fromX: 0, fromZ: 0, gx: 0, gz: 0 },
    };
  },
  begin(w) {
    const b = boss(w);
    if (!early(b)) return;
    calm(w, b);
    go(parts(b)[LUMP], "none");
    w.state.props[0].lava = 0;
    b.size = sizeOf(b.stage);
    b.x.lava = 0;
    stroll(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of parts(b)) p.t += STEP;
    if (b.x.glue > 0) b.x.glue = Math.max(0, b.x.glue - STEP);
    ACTS[b.act](w, b);
    if (!early(b)) {
      stepShot(w, b);
      stepHigh(w, b);
    }
    stepLumps(w, b);
    b.x.wound = clamp(b.x.wound + (gone(b) ? -STEP * 3 : STEP * 2), 0, 1);
    b.solid = b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (gone(b) || early(b)) return some;
    lumps(b).forEach((p, i) => {
      if (p.act !== "ready") return;
      const s = lumpSpots[i];
      s.x = p.pos[0];
      s.z = p.pos[2];
      s.r = AT.r;
      some.push(s);
    });
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.vx = b.vel[0];
    bodySpot.vz = b.vel[2];
    bodySpot.r = R;
    // A ball only clangs. Sprinkles hold his feet.
    bodySpot.sure = active(w).kind === "sprinkle" && b.act !== "stuck" && b.x.glued < STICKS;
    some.push(bodySpot);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (gone(b) || b.act === "rise") return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (gone(b) || b.act === "rise" || b.x.seen === w.kick.id) return null;
    for (let i = 0; i < lumps(b).length; i++) {
      const p = parts(b)[LUMP + i];
      // In the entrance the lump is his own.
      if (early(b) || p.act !== "ready" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > AT.r) continue;
      b.x.seen = w.kick.id;
      go(p, "back");
      w.state.props[i].lava = 0;
      w.state.props[i].cool = 0;
      say(w, { type: "ballHit", unit: idOf(LUMP + i), pos: at(p.pos), row: 1 });
      tell(w, "back", p.pos);
      return "hit";
    }
    if (distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R * b.size + BALL.r) return null;
    b.x.seen = w.kick.id;
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "clang");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (gone(b) || early(b) || b.act === "stuck" || b.act === "hurt" || b.x.glued >= STICKS || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    // What flies already comes down. Only the next shot has to wait.
    if (b.act === "aim") calm(w, b);
    b.x.again = 0;
    b.x.lava = 0;
    b.x.glued++;
    b.x.glue = 2.5 + w.tune.dizzyMore;
    go(b, "stuck", b.x.glue);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  /** A wall that is up stays up, so a press behind it never takes the cover away. A burned one has no ring. */
  fixed: (w, i) => up(w, i) || parts(boss(w))[LUMP + i].act === "burnt",
  tab(w, i) {
    const b = boss(w);
    return !gone(b) && !this.fixed!(w, i);
  },
  show(w) {
    const b = boss(w);
    return early(b) ? [] : lumps(b).filter((p) => p.act === "hot" || p.act === "ready").map((p) => p.pos);
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : parts(boss(w))[-2 - id].pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  carried(w) {
    boss(w).size = SMALL;
    go(boss(w), "carried");
  },
  thrown(w) {
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 2.4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    put(b as unknown as Part, d.x - d.nx * 2, 0, d.z - d.nz * 2);
    go(b, "jailed", b.stage >= 3 ? 2.4 : 1.3);
    tell(w, b.stage >= 3 ? "end" : "shut");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (gone(b) || early(b)) return null;
    const a = active(w);
    const ready = lumps(b).filter((p) => p.act === "ready").sort((p, q) => flatDist(p.pos, a.pos) - flatDist(q.pos, a.pos))[0];
    if (ready) return { hint: "lump", at: ready.pos };
    // One is on its way, or gets dark: a moment to wait.
    if (lumps(b).some((p) => p.act === "back" || p.act === "hot") && !b.x.again) return null;
    const i = cover(w, b);
    if (i < 0) return null;
    const ring = w.spec.props[i].pos;
    if (!up(w, i)) return { hint: "tab", at: ring };
    return flatDist(ring, a.pos) > 1.2 ? { hint: "cover", at: ring } : null;
  },
};
