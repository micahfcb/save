/**
 * The Pitch. A paper soccer field stands up out of the book. The goal is his mouth, and he pokes with his corner flags.
 * A poke that misses sticks in the ground. Pull the flag out, and he loses his hold and falls on his back with his mouth open.
 * Kick a ball in. He also shoots big balls, and one that is kicked back flies into his mouth.
 *
 * SIZE. 9 m wide, 6 m high, 0.3 m thick. `pos` is the middle of the goal line on the ground, `heading` looks out of the mouth.
 * The mouth is 3.4 m wide and 2 m high. The flags are 6 m long. Folded up small, to carry, `size` is 0.3.
 *
 * ACTS (boss.act)
 *   rise 1.8     the page folds up (intro)
 *   show 2.8     pokes one flag into empty ground, tugs at it, slips, sits down with his mouth open, gets up (intro, safe)
 *   drift        slides over the page and looks at the hero
 *   aim          draws the flags back, one warned line for each -> poke 0.3 -> tug 2.6 (pulls at the flags that are stuck)
 *   wind         puts a big ball in front of him, one wide warned line -> shoot 0.3 -> gape 2.8 (watches, mouth open)
 *   fall 0.6     a flag was pulled: over he goes, and he slides to a free place before the hero, 5 to 7.5 m away
 *   lying        on his back, mouth open
 *   gulp 0.8     a ball went in. One more is needed
 *   burp 1.4     stage 3: a kick at the shut mouth is swallowed, and he gives it back late with a burp
 *   getup 0.8
 *   stuck        sprinkles between his teeth: the mouth stays open
 *   dizzy        folded up small, can be grabbed. Then carried, flying, jailed, slip 1.2 (unfolds again)
 *
 * STANDS. A pull at a tab brings him down too: when one of his flags sits in that stand, or when he stands behind it or on it.
 * He comes to a stand while a hero waits at its tab. The second way works once in stage 1 and once in stage 2, then he is wise to it.
 *
 * STAGES. 1: two flags, one ball in the mouth. 2: four flags in two pairs, big balls, two balls. 3: two flags, faster, big
 * balls, a wrong kick is swallowed, two balls, and one more for a player whom nobody has caught in this level: he gets up in between. Round 2: big balls from stage 1 on. Round 3: four flags from stage 1 on, and a stand that catches a flag folds down.
 *
 * PARTS (boss.parts), always five: "flag1" (left low), "flag2" (right low), "flag3" (left high), "flag4" (right high), "ball".
 * Ids in `target`, events: -2, -3, -4, -5, -6.
 *   flag act "held"    at his corner
 *            "aim"     drawn back, `heading` along its line
 *            "poke"    `pos` is the tip on its way
 *            "stuck"   `pos` is where the tip sits: in the ground beside the hero, or in a raised stand. Grab pulls it out.
 *                      In a stand the tab of the stand does it too: the stand folds, and he goes down with it
 *            "pulled" 0.8  flies off, tumbling. Then "held" again (he has more paper)
 *   ball act "none", "wait" (in front of him), "fly", "lies" 3 s (missed: anybody can kick it), "back" (kicked, on its way to the mouth)
 *
 * X
 *   mouth    0 shut to 1 open. A ball goes in above 0.5
 *   gulps    balls swallowed in this stage. need: so many until he folds up
 *   upright  1 while he stands in "gulp", 0 when he swallows on his back
 *   down     seconds that he still lies there
 *   m1 m2 m3 m4   ids of the warnings of the flags, 0 none. mb: the one of the big ball
 *   (own memory of the rules: glue, turn, pair, seen, gx, gz, fromX, fromZ, side, caught, fed, wise)
 *
 * EVENTS { type: "boss", what }
 *   rise, show, poke, stick (a flag sits fast), pull (a hero has pulled it out), fall, open, shoot, back (the big ball was
 *   kicked back), gulp, clang (a kick met the shut mouth), burp, getup, full (he folds up), wake, shut, slip, end.
 *   Every danger gives `warn`.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { cast, isFree, met, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { behindStand, flip, leafOf } from "../props.ts";
import { BALL } from "../tuning.ts";
import { sendHunter, win } from "../waves.ts";
import { BOSS, active, at, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { ahead, glide, keepOpen } from "./move.ts";

/** gx, gz: where its line ends. aside: how far beside the hero it is meant. prop: the stand that it hits, or -1. */
type Part = NonNullable<Boss["parts"]>[number] & { gx: number; gz: number; aside: number; prop: number };
const NAMES = ["flag1", "flag2", "flag3", "flag4", "ball"];
const BIG = 4;
const idOf = (i: number) => -2 - i;
const HALF = 4.5;
const HIGH = 6;
const MOUTH = 1.7;
const POKE = { w: 1.5, past: 0.4, far: 17, time: 0.3, stuck: 5.5, inStand: 7 };
const SHOT = { w: 2.4, r: 1.2, past: 5, speed: 13, back: 17, lies: 3.2 };
const DOWN = 6.5;
const SMALL = 0.3;
const sizeOf = (stage: number) => 1 - 0.08 * (stage - 1);
/** Balls until he is full. The very last time it is one more, and for that he has to go down once more: only for a player whom nobody has caught in this level. */
const needOf = (w: World, stage: number) => (stage === 1 ? 1 : stage === 3 && !w.mercy && !w.state.setup.losses ? 3 : 2);

const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts as Part[];
const flags = (b: Boss) => parts(b).slice(0, BIG);
const bigBalls = (w: World) => boss(w).stage > 1 || w.state.setup.round > 1;
const stands = (b: Boss) => ["drift", "aim", "poke", "tug", "wind", "shoot", "gape", "burp", "stuck"].includes(b.act);
const folded = (b: Boss) => ["dizzy", "carried", "flying", "jailed", "slip"].includes(b.act);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const drift = (w: World, b: Boss) => go(b, "drift", w.tune.bossGap + 0.4);

/** The corner where a flag is held. */
function corner(b: Boss, i: number): V3 {
  const side = i % 2 ? 1 : -1;
  spot[0] = b.pos[0] - Math.cos(b.heading) * side * HALF * b.size;
  spot[1] = i < 2 ? 0.8 : HIGH * b.size;
  spot[2] = b.pos[2] - Math.sin(b.heading) * side * HALF * b.size;
  return spot;
}
const spot: V3 = [0, 0, 0];
function hold(b: Boss, i: number): void {
  const f = parts(b)[i];
  const c = corner(b, i);
  f.pos[0] = c[0];
  f.pos[1] = c[1];
  f.pos[2] = c[2];
  f.heading = b.heading;
}

/** Ends everything that he has announced, and takes the flags back. */
function calm(w: World, b: Boss): void {
  for (const m of ["m1", "m2", "m3", "m4", "mb"]) {
    endWarning(w, b.x[m]);
    b.x[m] = 0;
  }
  for (const f of flags(b)) if (f.act !== "pulled") go(f, "held");
  go(parts(b)[BIG], "none");
}

// --- Pokes

/** Where a flag would go now: past the hero, or into a stand that is in the way. */
function point(w: World, b: Boss, i: number): void {
  const f = parts(b)[i];
  const p = bossPrey(w);
  const c = corner(b, i);
  const x0 = c[0];
  const z0 = c[2];
  // Beside him means beside him as seen from here.
  const hx = p.pos[0] - b.pos[0];
  const hz = p.pos[2] - b.pos[2];
  const l = hyp(hx, hz) || 1;
  const dx = p.pos[0] - (hz / l) * f.aside - x0;
  const dz = p.pos[2] + (hx / l) * f.aside - z0;
  const d = hyp(dx, dz) || 1;
  const want = Math.min(POKE.far, d + POKE.past);
  const free = cast(w.ground, x0, z0, dx / d, dz / d, want, 0.2, "ball");
  f.prop = free < want && met.block ? met.block.prop : -1;
  f.heading = headingOf(dx, dz);
  f.gx = x0 + (dx / d) * Math.max(1, free);
  f.gz = z0 + (dz / d) * Math.max(1, free);
  const line = findWarning(w, b.x[`m${i + 1}`]);
  if (line?.shape.kind !== "line") return;
  line.pos[0] = x0;
  line.pos[2] = z0;
  line.shape.to[0] = f.gx;
  line.shape.to[2] = f.gz;
}
/** One flag at the hero, and one beside him, so that the other side is always free. */
function aim(w: World, b: Boss, pair: number): void {
  b.x.fed = 0;
  b.x.pair = pair;
  const quick = b.stage === 3 ? 0.35 : pair ? 0.2 : 0;
  go(b, "aim", Math.max(1.3, w.tune.bossWarn - quick));
  const side = w.rnd() < 0.5 ? 0 : 1;
  for (let k = 0; k < 2; k++) {
    const i = pair * 2 + (side ? 1 - k : k);
    const f = parts(b)[i];
    if (f.act === "stuck") continue;
    f.aside = k ? (i % 2 ? -3 : 3) : 0;
    go(f, "aim", b.dur);
    b.x[`m${i + 1}`] = warnLine(w, corner(b, i), 0, 0, POKE.w, b.dur).id;
    point(w, b, i);
  }
}
function poke(w: World, b: Boss): void {
  go(b, "poke", POKE.time);
  tell(w, "poke");
  flags(b).forEach((f, i) => {
    if (f.act !== "aim") return;
    go(f, "poke", POKE.time);
    const line = findWarning(w, b.x[`m${i + 1}`])!;
    b.x.caught = 0;
    for (const u of units(w)) if (u.side === "hero" && covers(line, u.pos[0], u.pos[2]) && hitHero(w, u, "poke") && u.id === w.state.active) b.x.caught = 1;
    // Who has caught the played hero pulls the flag back at once. A helper in the way does not cost the chance.
    if (b.x.caught) f.prop = -2;
  });
}
function stick(w: World, b: Boss): void {
  let any = false;
  flags(b).forEach((f, i) => {
    if (f.act !== "poke") return;
    endWarning(w, b.x[`m${i + 1}`]);
    b.x[`m${i + 1}`] = 0;
    if (f.prop === -2) {
      go(f, "held");
      return;
    }
    f.pos[0] = f.gx;
    f.pos[1] = 0;
    f.pos[2] = f.gz;
    go(f, "stuck", (f.prop >= 0 ? POKE.inStand : POKE.stuck) + w.tune.dizzyMore);
    any = true;
    tell(w, "stick", f.pos);
  });
  if ((b.stage === 2 || (b.stage === 1 && w.state.setup.round > 2)) && b.x.pair === 0) aim(w, b, 1);
  else if (any || flags(b).some((f) => f.act === "stuck")) go(b, "tug");
  else go(b, "tug", w.tune.bossRest * 0.6);
}
function dropDown(w: World, b: Boss): void {
  calm(w, b);
  go(b, "fall", 0.6);
  b.x.down = DOWN + w.tune.dizzyMore;
  tell(w, "fall");
  // The pull drags him along, so that he comes to lie before the hero, near enough for a kick and with nothing in between.
  const a = active(w);
  const h = headingOf(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]);
  b.x.fromX = b.pos[0];
  b.x.fromZ = b.pos[2];
  let best = -99;
  for (const turn of [0, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.5, -1.5, 2.1, -2.1, 3]) {
    for (const far of NEARBY) {
      const x = Math.sin(h + turn);
      const z = -Math.cos(h + turn);
      spot[0] = a.pos[0] + x * far;
      spot[2] = a.pos[2] + z * far;
      keepOpen(w, spot);
      const d = hyp(spot[0] - a.pos[0], spot[2] - a.pos[2]);
      if (d < 4 || !isFree(w.ground, spot[0], spot[2], 1.4)) continue;
      const clear = cast(w.ground, a.pos[0], a.pos[2], (spot[0] - a.pos[0]) / d, (spot[2] - a.pos[2]) / d, d, BALL.r, "ball") >= d - 0.05;
      const value = (clear ? 10 : 0) - Math.abs(turn) * 2 - Math.abs(d - 6) * 0.3;
      if (value <= best) continue;
      best = value;
      b.x.gx = spot[0];
      b.x.gz = spot[2];
    }
  }
  if (best === -99) {
    b.x.gx = b.pos[0];
    b.x.gz = b.pos[2];
  }
  // He looks where the mouth will be, so the next tap is a good kick.
  a.heading = headingOf(b.x.gx - a.pos[0], b.x.gz - a.pos[2]);
}
const NEARBY = [6, 7.5, 5];

// --- The big ball

function aimBig(w: World, b: Boss): void {
  const g = parts(b)[BIG];
  const p = bossPrey(w);
  const x = b.pos[0] + dirX(b.heading) * 1.4;
  const z = b.pos[2] + dirZ(b.heading) * 1.4;
  g.pos[0] = x;
  g.pos[1] = 0;
  g.pos[2] = z;
  const dx = p.pos[0] - x;
  const dz = p.pos[2] - z;
  const d = hyp(dx, dz) || 1;
  const free = cast(w.ground, x, z, dx / d, dz / d, d + SHOT.past, SHOT.r - 0.3, "ball");
  g.gx = x + (dx / d) * free;
  g.gz = z + (dz / d) * free;
  g.heading = headingOf(dx, dz);
  const line = findWarning(w, b.x.mb);
  if (line?.shape.kind !== "line") return;
  line.pos[0] = x;
  line.pos[2] = z;
  line.shape.to[0] = g.gx;
  line.shape.to[2] = g.gz;
}
function stepBig(w: World, b: Boss): void {
  const g = parts(b)[BIG];
  if (g.act === "fly") {
    const dx = g.gx - g.pos[0];
    const dz = g.gz - g.pos[2];
    const d = hyp(dx, dz);
    const step = Math.min(d, SHOT.speed * STEP);
    if (d > 1e-6) {
      g.pos[0] += (dx / d) * step;
      g.pos[2] += (dz / d) * step;
    }
    const line = findWarning(w, b.x.mb);
    for (const u of units(w)) {
      if (u.side === "hero" && line && covers(line, u.pos[0], u.pos[2]) && hyp(u.pos[0] - g.pos[0], u.pos[2] - g.pos[2]) < SHOT.r + 0.3) hitHero(w, u, "ball");
    }
    if (d > step + 1e-6) return;
    endWarning(w, b.x.mb);
    b.x.mb = 0;
    go(g, "lies", SHOT.lies + w.tune.dizzyMore);
  } else if (g.act === "lies") {
    if (g.t >= g.dur) go(g, "none");
  } else if (g.act === "back") {
    const dx = b.pos[0] - g.pos[0];
    const dz = b.pos[2] - g.pos[2];
    const d = hyp(dx, dz);
    const step = SHOT.back * STEP;
    if (d > step + 0.6) {
      g.pos[0] += (dx / d) * step;
      g.pos[2] += (dz / d) * step;
      return;
    }
    go(g, "none");
    if (b.x.mouth > 0.5) gulp(w, b);
    else tell(w, "clang");
  }
}
function gulp(w: World, b: Boss): void {
  b.x.gulps++;
  b.x.glue = 0;
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 1 });
  tell(w, "gulp");
  if (b.x.gulps === 2 && b.x.need === 3 && b.act === "lying") {
    // His last trick: he shuts the mouth on the ball and gets up. He has to be pulled down once more.
    go(b, "getup", 0.8);
    tell(w, "getup");
    return;
  }
  if (b.x.gulps < b.x.need) {
    b.x.upright = b.act === "lying" ? 0 : 1;
    go(b, "gulp", 0.8);
    return;
  }
  calm(w, b);
  pushOut(w.ground, b.pos, 0.8);
  go(b, "dizzy", 5.5 + w.tune.dizzyMore);
  say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  tell(w, "full");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    b.size = Math.min(1, b.t / b.dur) * sizeOf(b.stage);
    if (b.t < b.dur) return;
    go(b, "show", 2.8);
    tell(w, "show");
    const f = parts(b)[0];
    f.gx = b.pos[0] + dirX(b.heading) * 5 - 2;
    f.gz = b.pos[2] + dirZ(b.heading) * 5;
    f.heading = headingOf(f.gx - f.pos[0], f.gz - f.pos[2]);
    go(f, "aim", 0.7);
  },
  show(w, b) {
    // The whole trick in empty ground: he pokes, it sticks, he tugs, and he sits down with his mouth open.
    const f = parts(b)[0];
    if (f.act === "aim" && f.t >= f.dur) go(f, "poke", POKE.time);
    if (f.act === "poke") {
      const k = Math.min(1, f.t / f.dur);
      const c = corner(b, 0);
      f.pos[0] = c[0] + (f.gx - c[0]) * k;
      f.pos[1] = c[1] * (1 - k);
      f.pos[2] = c[2] + (f.gz - c[2]) * k;
      if (k >= 1) {
        go(f, "stuck", 0.9);
        tell(w, "stick", f.pos);
      }
    }
    if (f.act === "stuck" && f.t >= f.dur) {
      go(f, "held");
      tell(w, "open");
    }
    if (b.t >= b.dur) drift(w, b);
  },
  drift(w, b) {
    const a = active(w);
    const x = b.pos[0] - a.pos[0];
    const z = b.pos[2] - a.pos[2];
    const seen = Math.abs(wrap(headingOf(x, z) - w.camera)) < 0.6;
    const h = seen ? headingOf(x, z) : w.camera;
    // Somebody waits at a tab: he comes to look at that stand, until he has learned what it does.
    const lure = b.x.wise ? undefined : w.spec.props.find((p) => p.kind === "tab" && hyp(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]) < 2.2);
    const to = lure ? leafOf(lure) : null;
    glide(w, b, to ? to[0] : a.pos[0] + dirX(h) * 9, to ? to[1] : a.pos[2] + dirZ(h) * 9, 3.6, 0.3, 1.8);
    b.heading = turnTo(b.heading, headingOf(-x, -z), 1.8 * STEP);
    const faces = Math.abs(wrap(headingOf(-x, -z) - b.heading)) < 0.5;
    if (b.t < b.dur || w.state.phase !== "boss" || a.act === "squashed" || !faces || !(seen || b.t > b.dur + 3) || w.state.warnings.length) return;
    b.x.turn++;
    if (bigBalls(w) && b.x.turn % 2 === 0) {
      go(b, "wind", w.tune.bossWarn + 0.1);
      go(parts(b)[BIG], "wait");
      b.x.mb = warnLine(w, b.pos, b.pos[0], b.pos[2], SHOT.w, b.dur).id;
      aimBig(w, b);
    } else aim(w, b, 0);
  },
  aim(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.1) flags(b).forEach((f, i) => f.act === "aim" && point(w, b, i));
    if (b.t >= b.dur) poke(w, b);
  },
  poke(w, b) {
    const k = Math.min(1, b.t / b.dur);
    flags(b).forEach((f, i) => {
      if (f.act !== "poke") return;
      const c = corner(b, i);
      f.pos[0] = c[0] + (f.gx - c[0]) * k;
      f.pos[1] = c[1] * (1 - k);
      f.pos[2] = c[2] + (f.gz - c[2]) * k;
    });
    if (k >= 1) stick(w, b);
  },
  tug(w, b) {
    if (flags(b).some((f) => f.act === "stuck") || b.t < b.dur) return;
    drift(w, b);
  },
  wind(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.2) aimBig(w, b);
    if (b.t < b.dur) return;
    go(b, "shoot", 0.3);
    tell(w, "shoot");
    go(parts(b)[BIG], "fly");
  },
  shoot(_w, b) {
    if (b.t >= b.dur) go(b, "gape", 2.8);
  },
  gape(w, b) {
    // He looks after his ball as long as it is somewhere.
    if (b.t >= b.dur && parts(b)[BIG].act === "none") drift(w, b);
  },
  fall(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fromX + (b.x.gx - b.x.fromX) * k;
    b.pos[2] = b.x.fromZ + (b.x.gz - b.x.fromZ) * k;
    if (b.t < b.dur) return;
    go(b, "lying");
    tell(w, "open");
  },
  lying(w, b) {
    b.x.down -= STEP;
    if (b.x.down > 0) return;
    go(b, "getup", 0.8);
    tell(w, "getup");
  },
  gulp(w, b) {
    if (b.t < b.dur) return;
    if (b.x.upright) drift(w, b);
    else go(b, "lying");
  },
  burp(w, b) {
    if (b.t < b.dur) return;
    // Whoever feeds him on and on does not keep him from his next poke. Without it nobody could pull him down.
    if (++b.x.fed < 2 || w.state.phase !== "boss" || w.state.warnings.length) return drift(w, b);
    aim(w, b, 0);
  },
  getup(w, b) {
    if (b.t >= b.dur) drift(w, b);
  },
  stuck(w, b) {
    if (b.x.glue <= 0) drift(w, b);
  },
  dizzy(w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 8);
    if (b.t < b.dur) return;
    // He unfolds, and one ball less is missing next time.
    b.size = sizeOf(b.stage);
    b.x.gulps = b.x.need - 1;
    tell(w, "wake");
    drift(w, b);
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
    b.x.wise = b.stage === 3 ? 1 : 0;
    b.x.gulps = 0;
    b.x.need = needOf(w, b.stage);
    b.x.fromX = b.pos[0];
    b.x.fromZ = b.pos[2];
    const to = ahead(w, 9, 1.8);
    b.x.gx = to[0];
    b.x.gz = to[2];
    go(b, "slip", 1.2);
    tell(w, "slip");
  },
  slip(w, b) {
    const a = active(w);
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fromX + (b.x.gx - b.x.fromX) * k;
    b.pos[2] = b.x.fromZ + (b.x.gz - b.x.fromZ) * k;
    b.heading = turnTo(b.heading, headingOf(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]), 6 * STEP);
    b.size = SMALL + (sizeOf(b.stage) - SMALL) * k;
    if (k < 1) return;
    drift(w, b);
    // His fans come and help him.
    for (let i = 0; i < FANS[w.state.setup.round - 1][b.stage - 1]; i++) sendHunter(w, FANS[w.state.setup.round - 1][b.stage - 1]);
  },
};
/** Grabbers beside him, by round and stage. */
const FANS = [[0, 1, 2], [0, 1, 2], [0, 2, 2]];

const mouthSpot = makeSpot(BOSS);
const ballSpot = makeSpot(idOf(BIG));
const some: Spot[] = [];
/** He stands like a wall. On his back only the net is in the way, and one may walk over the rest of the paper. */
const wall = makeBulk(HALF, 1.3, 1);
const net = makeBulk(0, 1.4);
const round = makeBulk(0, SHOT.r + 0.35);
const solid: Bulk[] = [];

export const pitch: BossRules = {
  intro: 4.8,
  create(w, stage) {
    const p = w.spec.bossStart;
    const list: Part[] = NAMES.map((id, i) => ({ id, pos: [p[0], 0, p[2]], heading: Math.PI, act: i === BIG ? "none" : "held", t: 0, dur: 0, gx: 0, gz: 0, aside: 0, prop: -1 }));
    return {
      id: "pitch", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "rise", t: 0, dur: 1.8, size: 0, solid: 0, parts: list,
      x: {
        mouth: 0, gulps: 0, need: needOf(w, stage), down: 0, m1: 0, m2: 0, m3: 0, m4: 0, mb: 0,
        glue: 0, turn: 0, pair: 0, seen: 0, fromX: 0, fromZ: 0, gx: 0, gz: 0, side: 1, caught: 0, fed: 0, upright: 0, wise: stage === 3 ? 1 : 0,
      },
    };
  },
  begin(w) {
    const b = boss(w);
    if (b.act !== "show" && b.act !== "rise") return;
    b.size = sizeOf(b.stage);
    calm(w, b);
    drift(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const f of parts(b)) f.t += STEP;
    if (b.x.glue > 0) b.x.glue = Math.max(0, b.x.glue - STEP);
    ACTS[b.act](w, b);
    stepBig(w, b);
    flags(b).forEach((f, i) => {
      if (f.act === "stuck" && b.act !== "show" && f.t >= f.dur) {
        fold(w, f);
        go(f, "held");
      }
      if (f.act === "pulled" && f.t >= f.dur) go(f, "held");
      if (f.act === "held" || f.act === "aim") {
        const h = f.heading;
        hold(b, i);
        if (f.act === "aim") f.heading = h;
      }
    });
    const open = b.act === "lying" || b.act === "gape" || b.act === "shoot" || b.act === "stuck" || (b.act === "gulp" && !b.x.upright) || (b.act === "show" && b.t > 1.9 && b.t < 2.6);
    b.x.mouth = clamp(b.x.mouth + (open ? STEP * 6 : -STEP * 6), 0, 1);
    b.solid = b.x.mouth > 0.5 || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (folded(b) || b.act === "rise" || b.act === "show") return some;
    const g = parts(b)[BIG];
    if (g.act === "fly" || g.act === "lies") {
      ballSpot.x = g.pos[0];
      ballSpot.z = g.pos[2];
      ballSpot.vx = g.act === "fly" ? dirX(g.heading) * SHOT.speed : 0;
      ballSpot.vz = g.act === "fly" ? dirZ(g.heading) * SHOT.speed : 0;
      ballSpot.r = SHOT.r;
      some.push(ballSpot);
    }
    const a = active(w);
    const s = mouthSpot;
    s.x = b.pos[0];
    s.z = b.pos[2];
    s.vx = b.vel[0];
    s.vz = b.vel[2];
    s.r = MOUTH * 0.8;
    s.sure = b.x.mouth > 0.5 && (b.act === "lying" || b.act === "gulp" || before(b, b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]));
    some.push(s);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!folded(b) && b.act !== "rise" && b.act !== "fall") {
      const s = flat(b) ? net : wall;
      s.x = b.pos[0];
      s.z = b.pos[2];
      s.heading = b.heading;
      if (s === wall) s.half = HALF * b.size;
      solid.push(s);
    }
    const g = parts(b)[BIG];
    if (g.act === "lies") {
      round.x = g.pos[0];
      round.z = g.pos[2];
      solid.push(round);
    }
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (folded(b) || b.act === "rise" || b.act === "show" || b.x.seen === w.kick.id) return null;
    const g = parts(b)[BIG];
    if ((g.act === "fly" || g.act === "lies") && distToLine(g.pos[0], g.pos[2], x, z, tx, tz) < SHOT.r + BALL.r) {
      b.x.seen = w.kick.id;
      endWarning(w, b.x.mb);
      b.x.mb = 0;
      go(g, "back");
      say(w, { type: "ballHit", unit: idOf(BIG), pos: at(g.pos), row: 1 });
      tell(w, "back", g.pos);
      return "hit";
    }
    const dx = tx - x;
    const dz = tz - z;
    if (flat(b)) {
      if (b.x.mouth <= 0.5 || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > MOUTH + BALL.r) return null;
      b.x.seen = w.kick.id;
      gulp(w, b);
      return "hit";
    }
    // He stands there like a wall. Which side did it come from, and did it meet the mouth?
    const fx = dirX(b.heading);
    const fz = dirZ(b.heading);
    const was = (x - b.pos[0]) * fx + (z - b.pos[2]) * fz;
    const is = (tx - b.pos[0]) * fx + (tz - b.pos[2]) * fz;
    const edge = BALL.r + 0.15;
    if (!((was >= edge && is < edge) || (was <= -edge && is > -edge))) return null;
    const across = Math.abs((tx - b.pos[0]) * -fz + (tz - b.pos[2]) * fx);
    if (across > HALF * b.size + BALL.r) return null;
    b.x.seen = w.kick.id;
    const front = before(b, dx, dz);
    const mouth = front && across < MOUTH + BALL.r;
    if (mouth && b.x.mouth > 0.5) {
      gulp(w, b);
      return "hit";
    }
    if (mouth && b.stage === 3 && b.act === "drift") {
      go(b, "burp", 1.4);
      tell(w, "burp");
      say(w, { type: "ballBlocked", pos: at(b.pos), why: "wall" });
      return "swallowed";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "clang");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (!stands(b) || b.act === "stuck" || distToLine(x, z, ...ends(b)) > r) return false;
    calm(w, b);
    b.x.glue = 2.8 + w.tune.dizzyMore;
    go(b, "stuck", b.x.glue);
    tell(w, "open");
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach) return BOSS;
    if (b.act === "show" || b.act === "dizzy") return null;
    let best = reach + 0.3;
    let found: number | null = null;
    flags(b).forEach((f, i) => {
      const d = hyp(f.pos[0] - x, f.pos[2] - z);
      if (f.act !== "stuck" || d >= best) return;
      best = d;
      found = idOf(i);
    });
    return found;
  },
  pull(w, id) {
    if (id === BOSS) return false;
    const b = boss(w);
    const f = parts(b)[-2 - id];
    fold(w, f);
    go(f, "pulled", 0.8);
    tell(w, "pull", f.pos);
    dropDown(w, b);
    return true;
  },
  tab(w, i, now) {
    const b = boss(w);
    if (!stands(b)) return false;
    // A flag that sits in the stand goes down with it, and he goes with the flag.
    const f = flags(b).find((p) => p.act === "stuck" && p.prop === i);
    if (!f && (b.x.wise || ![-2.2, 0, 2.2].some((k) => behindStand(w, i, b.pos[0] + Math.cos(b.heading) * k, b.pos[2] + Math.sin(b.heading) * k, 0.3)))) return false;
    if (!now) return true;
    if (!f) b.x.wise = 1;
    if (f) go(f, "pulled", 0.8);
    tell(w, "pull", f?.pos ?? b.pos);
    dropDown(w, b);
    return true;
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
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", b.stage >= 3 ? 2.4 : 1.3);
    tell(w, b.stage >= 3 ? "end" : "shut");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (folded(b)) return null;
    if (b.x.mouth > 0.5) return { hint: "mouth", at: b.pos };
    const g = parts(b)[BIG];
    if (g.act === "lies") return { hint: "kick", at: g.pos };
    const f = flags(b).find((p) => p.act === "stuck");
    // A tab that brings him down now, when it is nearer than the flag. Or one to wait at.
    const a = active(w);
    const near = (p: V3) => hyp(p[0] - a.pos[0], p[2] - a.pos[2]);
    const far = f ? Math.min(9, near(f.pos)) : 9;
    const t = w.spec.props.find((p, i) => p.kind === "tab" && near(p.pos) < far && ((!f && b.act === "drift" && !b.x.wise && near(p.pos) < 6) || this.tab!(w, i, false)));
    if (t) return { hint: "tab", at: t.pos };
    return f ? { hint: "pull", at: f.pos } : null;
  },
};

const flat = (b: Boss) => b.act === "lying" || b.act === "fall" || b.act === "getup" || (b.act === "gulp" && !b.x.upright);
/** Somebody who looks along (dx, dz) sees his front. */
const before = (b: Boss, dx: number, dz: number) => dx * dirX(b.heading) + dz * dirZ(b.heading) < 0;
/** Both ends of the goal line. */
const ends = (b: Boss): [number, number, number, number] => {
  const x = Math.cos(b.heading) * HALF * b.size;
  const z = Math.sin(b.heading) * HALF * b.size;
  return [b.pos[0] - x, b.pos[2] - z, b.pos[0] + x, b.pos[2] + z];
};
/** Round 3: a stand catches one flag, and then it folds down. */
function fold(w: World, f: Part): void {
  if (w.state.setup.round < 3 || f.prop < 0 || !w.turnedOn[f.prop] || w.spec.props[f.prop].kind !== "tab") return;
  flip(w, f.prop);
  f.prop = -1;
}
