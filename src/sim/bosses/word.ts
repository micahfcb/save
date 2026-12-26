/**
 * The Word. Four letters, B O S S, with eyes and one big nose. Together they stamp. A kick at the nose and they fall apart.
 * Then each letter is a crook with a question of its own. The jail must spell his name: B, O, S, S. The sign above it shows who
 * comes next. The right one stays in, the others get a fright and spell themselves together again from what is still free.
 * So each letter is a round of its own, four in all: BOSS, OSS, SS, S. No throw and no power jails two in one round.
 * stage 1 BOSS, stage 2 OSS, stage 3 SS and then S (`lit` 3). A wrong one looks out, shakes his head and jumps out again. That costs nothing.
 *
 * SIZE. A letter is 1.8 m wide, 2.6 m high, 0.8 m thick. In the word they stand side by side, 1.85 m apart, with `pos`
 * in the middle and `heading` out of the front. The nose is in the middle of the front. Size 0.6 for a carried letter.
 *
 * ACTS of the whole word (boss.act)
 *   rise 1.6     the letters drop out of the sky, one after the other: B, O, S, S (intro)
 *   sneeze 2.2   the nose itches: they hop apart and back together. The secret, shown in safety (intro)
 *   march        shuffles towards the hero and turns slowly
 *   lift         draws himself up, warned ring under the hero (it follows, then stays) -> stamp 0.4 -> rest
 *   shiver       from stage 2: three warned rings, ink drops hang above them -> shake 0.5 -> rest
 *   rest         out of breath, the nose hangs down. Only now, and in the first 1.5 s of `march` after it, a kick counts.
 *                Else he holds his nose (x.nose is 0). Before it he does one attack, and more in a row in later stages
 *   stuck        full of sprinkles
 *   apart        the letters are on their own. `pos` is the middle of the free ones, `solid` is 0
 *   call 2.2     the free letters run to one place, 8 m before the hero as the camera looks, and spell themselves together. Harmless.
 *                It follows each letter that goes to jail, also when only one is left, and `apart` when its time is over
 *   jailed 2.6   all are in: the end
 *
 * PARTS (boss.parts), always four, in this order: "b", "o", "s1", "s2". Ids in `target`, `carries`, events: -2, -3, -4, -5.
 *   act "word"     at his place in the word, moves with it
 *       "hop"      a harmless jump out of the word, or back into it
 *       "dizzy"    can be grabbed. "glued" the same, in sprinkles. "wedged" the same: B in a wall
 *       "tangled"  only both S together: one knot. One grab lifts both, one throw jails both
 *       "carried", "flying", "jailed" (sits in the jail for the rest of the fight)
 *       "back" 1.5 s: a wrong one. For 0.7 s he stands in his place in the jail, then he jumps out through the open door. Harmless
 *   B:  "stroll" -> "puff" (warned line, scrapes his foot) -> "charge" -> "wedged" 4 s when a wall was in the way,
 *       or "skid" 1.3 s when not. His belly bounces a kick off, except in the skid. Question: what stands behind you?
 *   O:  "roll" along a circle (x.ox, x.oz, x.or, direction x.od, drawn on the ground), "wobble" 1.1 s now and then.
 *       He turns back at anything in his way, also at a shut door. He hurts nobody. Question: where will he be?
 *   S:  "sway" side by side -> "curl" (warned line) -> "whip" 0.35 -> "sway". Question: can one kick meet both?
 *
 * X
 *   lit      right letters in a row, 0 to 4: so many of the empty letters above the jail are lit
 *   order    always 1: the sign always shows the next one
 *   clean    1 while no wrong letter was thrown in. Then the whole word pays more
 *   free     letters that are not in jail
 *   nose     1 while a kick at the nose counts
 *   left     1 to 0: time until the free letters call each other together
 *   ox oz or od   the circle of O and his direction (1 clockwise from above, -1)
 *   tangled  1 while both S are one knot
 *   last     place in `parts` of the letter that went to jail last, -1 none
 *   m0 m1 m2 ids of his warnings, 0 none. Together: the ring of the stamp is m0, the three rings of the ink are m0 to m2.
 *            Apart: the line of B is m0, those of the two S are m1 and m2
 *   jailed   1 from the moment when one stays in until the others are together again. Nobody can be hit or lifted then
 *   (own memory of the rules: glue, turn, again, gx, gz, fromX, fromZ, seen, caught, gap, tired, side)
 *
 * EVENTS { type: "boss", what }
 *   rise, sneeze, stamp, shake, nose (a kick met letters, not the nose: he laughs and it wiggles), apart, call, together,
 *   puff, charge, crash (B in a wall), skid, turnback (O), whip, tangle,
 *   letter (a right one, the sign lights up), wrong (he comes out again, `last` says who), spelled (all four in order), end.
 *   A letter in jail gives the usual `jailed` with boss: true. Every danger gives `warn`.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { bossPrey, inView } from "../attack.ts";
import { hitHero, mendAll } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { cast, isFree, met, pushOut } from "../ground.ts";
import { TAU, clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { flip } from "../props.ts";
import { BALL, BOMB } from "../tuning.ts";
import { win } from "../waves.ts";
import { active, at, say, units, type World } from "../world.ts";
import { ahead, glide } from "./move.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

/** A letter, with what it remembers. a: seconds until it does something. gx, gz: where it goes. seen: the last kick that met it. */
type Letter = NonNullable<Boss["parts"]>[number] & { a: number; gx: number; gz: number; seen: number };
const NAMES = ["b", "o", "s1", "s2"];
const B = 0;
const O = 1;
const S1 = 2;
const S2 = 3;
const idOf = (i: number) => -2 - i;
const indexOf = (id: number) => -2 - id;

const GAP = 1.85;
const R = 0.8;
const NOSE = 1.3;
const STAMP = { r: 3, commit: 1, more: 0.3 };
/** The three rings of the ink stay where they are, so whoever walks out of one does not walk into the next. */
const INK = { r: 2.2 };
/** Until they call each other: a whole round apart, or one jump of fright after one of them went to jail. So each stage takes one throw. `wait`: so long a letter who cannot attack from his place stays there. */
const APART = { time: 21, fright: 0.6, call: 2.2, wait: 5 };
const CHARGE = { far: 12, speed: 13, w: 2, hit: 1.3, wedged: 4.5, skid: 1.4 };
const ROLL = { speed: 6.2, go: 3.6, wobble: 1.2 };
const WHIP = { far: 8.5, w: 1.7, time: 0.35, /** Whoever is not wanted yet leaves the stage to the others: so long after each whip, and at first. */ other: 8, begin: 5 };
const TANGLED = 6.5;
const DIZZY = 4.5;

const LOOSE = new Set(["dizzy", "glued", "wedged", "tangled"]);
const GONE = new Set(["carried", "flying", "jailed"]);
/** Thrown in by mistake: he looks out, and then he jumps. After it there is time enough for the right one. */
const BACK = { act: "back", look: 0.7, time: 1.5, out: 5, left: 9 };
const letters = (b: Boss) => b.parts as Letter[];
const loose = (l: Letter) => LOOSE.has(l.act);
const awake = (l: Letter) => !loose(l) && !GONE.has(l.act) && l.act !== "hop" && l.act !== "word" && l.act !== BACK.act;
const together = (b: Boss) => b.act !== "apart" && b.act !== "call" && b.act !== "jailed";
const boss = (w: World) => w.state.boss!;

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function noMarks(w: World): void {
  const b = boss(w);
  for (const m of ["m0", "m1", "m2"]) {
    endWarning(w, b.x[m]);
    b.x[m] = 0;
  }
}
const markOf = (i: number) => (i === B ? "m0" : i === S1 ? "m1" : "m2");
/** Ends what a letter has announced. */
function calm(w: World, i: number): void {
  if (i === O) return;
  const b = boss(w);
  endWarning(w, b.x[markOf(i)]);
  b.x[markOf(i)] = 0;
}

/** Puts the letters of the word side by side. Seen from the front they read from left to right. */
function line(w: World): void {
  const b = boss(w);
  const free = letters(b).filter((l) => !GONE.has(l.act));
  free.forEach((l, i) => {
    const o = ((free.length - 1) / 2 - i) * GAP;
    l.gx = b.pos[0] + Math.cos(b.heading) * o;
    l.gz = b.pos[2] + Math.sin(b.heading) * o;
    if (l.act !== "word") return;
    l.pos[0] = l.gx;
    l.pos[1] = b.pos[1];
    l.pos[2] = l.gz;
    l.heading = b.heading;
    // The page is narrow in places, so the word bends round what stands there.
    if (b.act !== "stamp") pushOut(w.ground, l.pos, 0.5);
    // Not at the edge either, so that somebody fits between him and it.
    const k = Math.min(1, (w.ground.radius - 2.4) / (hyp(l.pos[0], l.pos[2]) || 1));
    l.pos[0] *= k;
    l.pos[2] *= k;
  });
}
// --- The whole word

const rest = (w: World, b: Boss, part = 1) => go(b, "rest", (w.tune.bossRest + 0.2 - 0.2 * (b.stage - 1)) * part);
const march = (w: World, b: Boss) => go(b, "march", w.tune.bossGap + 0.8);

function lift(w: World, b: Boss): void {
  const p = bossPrey(w);
  go(b, "lift", w.tune.bossWarn + STAMP.more);
  b.x.m0 = warnRing(w, p.pos[0], p.pos[2], STAMP.r, b.dur).id;
  follow(w, b);
}
/** The ring follows him first, and then stays long enough to walk out of it. Never close to the edge, so there is a way out on all sides. */
function follow(w: World, b: Boss): void {
  if (b.dur - b.t < STAMP.commit) return;
  const ring = findWarning(w, b.x.m0);
  if (!ring) return;
  const p = bossPrey(w);
  const k = inside(w, p.pos);
  ring.pos[0] = p.pos[0] * k;
  ring.pos[2] = p.pos[2] * k;
}
const inside = (w: World, p: V3) => Math.min(1, (w.ground.radius - 5) / (hyp(p[0], p[2]) || 1));
function hitRing(w: World, mark: string, by: string): void {
  const ring = findWarning(w, boss(w).x[mark]);
  if (!ring) return;
  for (const u of units(w)) if (u.side === "hero" && covers(ring, u.pos[0], u.pos[2]) && hitHero(w, u, by) && u.mind.team) boss(w).x.caught = 1;
}
/** After he has caught somebody he enjoys it for a while. */
function enjoy(w: World, b: Boss): void {
  rest(w, b, b.x.caught ? 1.5 : 1);
  b.x.tired = 1;
  b.x.caught = 0;
}

function fall(w: World): void {
  const b = boss(w);
  noMarks(w);
  b.x.glue = 0;
  b.x.again = 0;
  b.x.jailed = 0;
  go(b, "apart", APART.time + 4 * Math.max(0, w.tune.ease));
  tell(w, "apart");
  b.x.gap = 1.2;
  b.pos[1] = 0;
  letters(b).forEach((l, i) => {
    if (GONE.has(l.act)) return;
    go(l, "hop", 0.6);
    const a = active(w);
    // A fan, away from the hero, so that he sees all of them.
    const h = headingOf(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]) + [-1, 0, 0.75, 1.1][i];
    spot[0] = b.pos[0] + dirX(h) * 3.2;
    spot[2] = b.pos[2] + dirZ(h) * 3.2;
    pushOut(w.ground, spot, R);
    l.gx = spot[0];
    l.gz = spot[2];
    l.a = 0.8 + i * 0.7 + (i < S1 || right(b, i) ? 0 : WHIP.begin);
  });
}
const spot: V3 = [0, 0, 0];

/** What he does before he is out of breath, for each letter that is in: a stamp, the ink, both, and the last one alone stamps twice. In the later rounds more. */
const COMBOS: ("lift" | "shiver")[][] = [["lift"], ["shiver"], ["lift", "shiver"], ["lift", "lift"], ["shiver", "lift", "lift"]];
const combo = (w: World, b: Boss) => COMBOS[b.x.lit + (w.state.setup.round > 1 && b.x.lit > 0 ? 1 : 0)];
/** The next attack of the row, or a rest. */
function next(w: World, b: Boss): void {
  const row = combo(w, b);
  const what = row[row.length - b.x.again];
  if (b.x.again <= 0 || !what) {
    b.x.again = 0;
    enjoy(w, b);
    return;
  }
  b.x.again--;
  if (what === "lift") lift(w, b);
  else shiver(w, b);
}
function shiver(w: World, b: Boss): void {
  b.x.turn++;
  go(b, "shiver", w.tune.bossWarn + STAMP.more);
  const p = bossPrey(w);
  const side = b.x.turn % 2 ? 1 : -1;
  const k = inside(w, p.pos);
  const x = p.pos[0] * k;
  const z = p.pos[2] * k;
  b.x.m0 = warnRing(w, x, z, INK.r, b.dur).id;
  // The other two leave room to step aside between them.
  for (const [m, s] of [["m1", 1], ["m2", -1]] as const) {
    const h = w.camera + s * 1.25 + side * 0.25;
    b.x[m] = warnRing(w, x + dirX(h) * 5.6, z + dirZ(h) * 5.6, INK.r, b.dur).id;
  }
}

const WORD: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    line(w);
    letters(b).forEach((l, i) => {
      if (l.act === "jailed") return;
      const k = clamp((b.t - i * 0.28) / 0.45, 0, 1);
      l.act = "word";
      l.pos[1] = 9 * (1 - k * k);
    });
    if (b.t < b.dur) return;
    go(b, "sneeze", 2.2);
    tell(w, "sneeze");
  },
  sneeze(w, b) {
    line(w);
    // Apart and together again, as a promise of what a kick will do.
    const k = Math.sin(clamp((b.t - 0.7) / 1.1, 0, 1) * Math.PI);
    for (const l of letters(b)) {
      if (l.act !== "word") continue;
      l.pos[0] += (l.pos[0] - b.pos[0]) * 0.6 * k;
      l.pos[2] += (l.pos[2] - b.pos[2]) * 0.6 * k;
      l.pos[1] = k * 0.9;
    }
    if (b.t >= b.dur) march(w, b);
  },
  march(w, b) {
    const a = active(w);
    const x = b.pos[0] - a.pos[0];
    const z = b.pos[2] - a.pos[2];
    const d = hyp(x, z) || 1;
    // Before the hero, where the camera sees him.
    const seen = Math.abs(wrap(headingOf(x, z) - w.camera)) < 0.7;
    const h = seen ? headingOf(x, z) : w.camera;
    glide(w, b, a.pos[0] + dirX(h) * 7, a.pos[2] + dirZ(h) * 7, 3 + 0.4 * b.stage, 0.3, 1.4);
    b.heading = turnTo(b.heading, headingOf(-x, -z), 1.6 * STEP);
    if (b.t < b.dur || w.state.phase !== "boss" || a.act === "squashed" || !(seen || b.t > b.dur + 3) || (d > 14 && b.t < b.dur + 3) || w.state.warnings.length) return;
    b.x.again = combo(w, b).length;
    next(w, b);
  },
  lift(w, b) {
    follow(w, b);
    const a = active(w);
    b.heading = turnTo(b.heading, headingOf(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]), 1.6 * STEP);
    b.pos[1] = 0.4 * Math.min(1, b.t / b.dur);
    if (b.t < b.dur) return;
    const ring = findWarning(w, b.x.m0)!;
    b.x.fromX = b.pos[0];
    b.x.fromZ = b.pos[2];
    b.x.gx = ring.pos[0];
    b.x.gz = ring.pos[2];
    go(b, "stamp", 0.4);
  },
  stamp(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fromX + (b.x.gx - b.x.fromX) * k;
    b.pos[2] = b.x.fromZ + (b.x.gz - b.x.fromZ) * k;
    b.pos[1] = 0.4 * (1 - k) + 3 * 4 * k * (1 - k);
    if (k < 1) return;
    b.pos[1] = 0;
    pushOut(w.ground, b.pos, 1.4);
    tell(w, "stamp");
    hitRing(w, "m0", "stamp");
    noMarks(w);
    // Round 3: the page jumps, and the doors near him flip.
    if (w.state.setup.round === 3) w.spec.props.forEach((p, i) => p.kind === "door" && hyp(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]) < 9 && flip(w, i));
    next(w, b);
  },
  shiver(w, b) {
    if (b.t < b.dur) return;
    go(b, "shake", 0.5);
    tell(w, "shake");
    for (const m of ["m0", "m1", "m2"]) hitRing(w, m, "ink");
    noMarks(w);
  },
  shake(w, b) {
    if (b.t >= b.dur) next(w, b);
  },
  rest(w, b) {
    if (b.t >= b.dur) march(w, b);
  },
  stuck(w, b) {
    if (b.x.glue <= 0) rest(w, b, 0.3);
  },
  apart,
  call(w, b) {
    line(w);
    let there = true;
    for (const l of letters(b)) {
      if (GONE.has(l.act)) continue;
      const k = Math.min(1, STEP / Math.max(STEP, b.dur - b.t));
      l.pos[0] += (l.gx - l.pos[0]) * k;
      l.pos[2] += (l.gz - l.pos[2]) * k;
      l.pos[1] = Math.abs(Math.sin(b.t * 9)) * 0.6;
      l.heading = turnTo(l.heading, b.heading, 8 * STEP);
      if (b.t < b.dur) there = false;
    }
    if (!there) return;
    for (const l of letters(b)) if (!GONE.has(l.act)) go(l, "word");
    if (b.x.jailed) b.stage = Math.min(3, b.x.lit + 1);
    // The fourth round is still stage 3, but it is a new start for the heroes too.
    if (b.x.jailed && b.x.lit === 3) mendAll(w);
    b.x.jailed = 0;
    b.x.tired = 0;
    tell(w, "together");
    march(w, b);
  },
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

// --- The letters on their own

function apart(w: World, b: Boss): void {
  const list = letters(b);
  let x = 0;
  let z = 0;
  let n = 0;
  let busy = false;
  if (b.x.gap > 0) b.x.gap -= STEP;
  list.forEach((l, i) => {
    if (GONE.has(l.act)) {
      busy ||= l.act !== "jailed";
      return;
    }
    if (loose(l)) {
      // The round is over: nobody lies there any more.
      if (b.x.jailed) {
        if (l.act === "tangled") b.x.tangled = 0;
        jump(l, l.pos[0], l.pos[2]);
        return;
      }
      busy = true;
      if (l.t >= l.dur) wake(w, i);
    } else if (l.act === "hop") {
      const k = Math.min(1, l.t / l.dur);
      const part = Math.min(1, STEP / Math.max(STEP, l.dur - l.t));
      l.pos[0] += (l.gx - l.pos[0]) * part;
      l.pos[2] += (l.gz - l.pos[2]) * part;
      l.pos[1] = 5 * k * (1 - k);
      if (k >= 1) {
        l.pos[1] = 0;
        start(w, i);
      }
    } else if (l.act === BACK.act) {
      busy = true;
      stepBack(w, l, i);
    } else if (i === B) stepB(w, l);
    else if (i === O) stepO(w, l);
    else stepS(w, i);
    x += l.pos[0];
    z += l.pos[2];
    n++;
  });
  if (n) {
    b.pos[0] = x / n;
    b.pos[2] = z / n;
  }
  b.x.left = clamp(1 - b.t / b.dur, 0, 1);
  if (b.t < b.dur || busy) return;
  list.forEach((_, i) => calm(w, i));
  const a = active(w);
  const to = ahead(w, 8, 2);
  b.pos[0] = to[0];
  b.pos[2] = to[2];
  b.heading = headingOf(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
  go(b, "call", APART.call);
  tell(w, "call");
  for (const l of list) if (!GONE.has(l.act)) go(l, "hop");
}

/** The jail does not keep him. */
function comeBack(w: World, l: Letter, i: number): void {
  const d = w.ground.door;
  cell(w, l, i);
  go(l, BACK.act, BACK.time);
  const side = i === S2 ? 1.6 : 0;
  l.gx = d.x + d.nx * BACK.out - d.nz * side;
  l.gz = d.z + d.nz * BACK.out + d.nx * side;
}
/** Out of the jail again, over the threshold and before the door. */
function stepBack(w: World, l: Letter, i: number): void {
  if (l.t < BACK.look) return;
  const k = Math.min(1, (l.t - BACK.look) / (BACK.time - BACK.look));
  const part = Math.min(1, STEP / Math.max(STEP, l.dur - l.t));
  l.pos[0] += (l.gx - l.pos[0]) * part;
  l.pos[2] += (l.gz - l.pos[2]) * part;
  l.pos[1] = 5 * k * (1 - k);
  if (k < 1) return;
  start(w, i);
  l.a = 1.5;
}
/** The one who comes next on the sign. Both S are the same. */
function wanted(b: Boss): number {
  if (b.x.lit < 2) return b.x.lit;
  return letters(b)[S1].act === "jailed" ? S2 : S1;
}
const right = (b: Boss, i: number) => (i >= S1 ? b.x.lit >= 2 : i === b.x.lit);
/** A harmless jump to another place. */
function jump(l: Letter, x: number, z: number): void {
  l.gx = x;
  l.gz = z;
  go(l, "hop", APART.fright);
}
/** He stood in a corner from where he could not attack: he jumps into the picture. */
function comeOut(w: World, l: Letter): boolean {
  if (l.a > -APART.wait || w.state.phase !== "boss") return false;
  const to = ahead(w, 7, R);
  jump(l, to[0], to[2]);
  l.a = 0.8;
  return true;
}
/** What a letter does when nothing is wrong with it. */
function start(w: World, i: number): void {
  const l = letters(boss(w))[i];
  l.pos[1] = 0;
  if (i === B) go(l, "stroll");
  else if (i === O) {
    circle(w, l);
    go(l, "roll", ROLL.go);
  } else go(l, "sway");
}
function wake(w: World, i: number): void {
  const b = boss(w);
  if (letters(b)[i].act === "tangled") b.x.tangled = 0;
  say(w, { type: "wokeUp", unit: idOf(i) });
  start(w, i);
  letters(b)[i].a = 1.5;
}
/** One attack at a time, in round 3 two. */
const mayAttack = (w: World, l: Letter) => {
  const b = boss(w);
  return l.a <= 0 && b.x.gap <= 0 && !b.x.jailed && w.state.phase === "boss" && w.state.warnings.length < (w.state.setup.round === 3 ? 2 : 1) && active(w).act !== "squashed" && inView(w, l);
};
function walkTo(w: World, l: Letter, x: number, z: number, speed: number): void {
  const dx = x - l.pos[0];
  const dz = z - l.pos[2];
  const d = hyp(dx, dz);
  if (d < 0.4) return;
  l.pos[0] += (dx / d) * speed * STEP;
  l.pos[2] += (dz / d) * speed * STEP;
  pushOut(w.ground, l.pos, R);
}
/** Draws or moves the line of an attack. It goes through the hero and on, up to the first wall. */
function point(w: World, i: number, far: number): void {
  const b = boss(w);
  const l = letters(b)[i];
  const p = bossPrey(w);
  const h = headingOf(p.pos[0] - l.pos[0], p.pos[2] - l.pos[2]);
  const free = Math.max(0.5, cast(w.ground, l.pos[0], l.pos[2], dirX(h), dirZ(h), far, R, "walk"));
  l.heading = h;
  l.gx = l.pos[0] + dirX(h) * free;
  l.gz = l.pos[2] + dirZ(h) * free;
  const line = findWarning(w, b.x[markOf(i)]);
  if (line?.shape.kind !== "line") return;
  line.shape.to[0] = l.gx;
  line.shape.to[2] = l.gz;
}

function stepB(w: World, l: Letter): void {
  const b = boss(w);
  l.a -= STEP;
  if (l.act === "stroll") {
    const p = bossPrey(w);
    const x = l.pos[0] - p.pos[0];
    const z = l.pos[2] - p.pos[2];
    const d = hyp(x, z) || 1;
    l.heading = turnTo(l.heading, headingOf(-x, -z), 3 * STEP);
    const h = inView(w, l) ? headingOf(x, z) : w.camera;
    walkTo(w, l, p.pos[0] + dirX(h) * 7, p.pos[2] + dirZ(h) * 7, 3);
    if (d < 4.5 || d > 9.5 || !mayAttack(w, l)) {
      comeOut(w, l);
      return;
    }
    go(l, "puff", w.tune.grabberWarn + 0.3);
    b.x.m0 = warnLine(w, l.pos, p.pos[0], p.pos[2], CHARGE.w, l.dur).id;
    point(w, B, CHARGE.far);
    tell(w, "puff", l.pos);
  } else if (l.act === "puff") {
    if (l.dur - l.t > w.tune.commit) point(w, B, CHARGE.far);
    if (l.t < l.dur) return;
    go(l, "charge", Math.max(0.2, hyp(l.gx - l.pos[0], l.gz - l.pos[2]) / CHARGE.speed));
    tell(w, "charge", l.pos);
  } else if (l.act === "charge") {
    const part = Math.min(1, STEP / Math.max(STEP, l.dur - l.t));
    l.pos[0] += (l.gx - l.pos[0]) * part;
    l.pos[2] += (l.gz - l.pos[2]) * part;
    const line = findWarning(w, b.x.m0);
    for (const u of units(w)) {
      if (u.side === "hero" && line && covers(line, u.pos[0], u.pos[2]) && hyp(u.pos[0] - l.pos[0], u.pos[2] - l.pos[2]) < CHARGE.hit) hitHero(w, u, "charge");
    }
    if (l.t < l.dur) return;
    calm(w, B);
    b.x.gap = w.tune.attackGap;
    // Was there a wall, a door, or the edge of the page?
    const wall = cast(w.ground, l.pos[0], l.pos[2], dirX(l.heading), dirZ(l.heading), 0.3, R, "walk") < 0.3 && (met.block !== null || met.edge);
    if (wall) {
      go(l, "wedged", CHARGE.wedged + w.tune.dizzyMore);
      tell(w, "crash", l.pos);
    } else {
      go(l, "skid", CHARGE.skid);
      tell(w, "skid", l.pos);
    }
  } else if (l.t >= l.dur) {
    go(l, "stroll");
    l.a = 1.2;
  }
}

/** A circle through his place that is as free as can be, and passes before the hero. */
function circle(w: World, l: Letter): void {
  const b = boss(w);
  const a = active(w);
  let best = -1;
  for (let tries = 0; tries < 14; tries++) {
    const h = w.rnd.range(0, TAU);
    const r = w.rnd.range(4, 7);
    const x = l.pos[0] + dirX(h) * r;
    const z = l.pos[2] + dirZ(h) * r;
    let free = 0;
    for (let k = 0; k < 20; k++) if (isFree(w.ground, x + Math.cos((k * TAU) / 20) * r, z + Math.sin((k * TAU) / 20) * r, R - 0.1)) free++;
    const value = free - Math.max(0, hyp(x - a.pos[0], z - a.pos[2]) - 7) * 0.7;
    if (value <= best) continue;
    best = value;
    b.x.ox = x;
    b.x.oz = z;
    b.x.or = r;
  }
  if (w.rnd() < 0.5) b.x.od = -b.x.od;
}
function stepO(w: World, l: Letter): void {
  const b = boss(w);
  if (l.act === "wobble") {
    if (l.t >= l.dur) go(l, "roll", ROLL.go);
    return;
  }
  const speed = ROLL.speed * w.tune.crookSpeed;
  const angle = Math.atan2(l.pos[2] - b.x.oz, l.pos[0] - b.x.ox);
  const next = angle + ((b.x.od * speed) / b.x.or) * STEP;
  const x = b.x.ox + Math.cos(next) * b.x.or;
  const z = b.x.oz + Math.sin(next) * b.x.or;
  l.heading = headingOf(-Math.sin(next) * b.x.od, Math.cos(next) * b.x.od);
  if (isFree(w.ground, x, z, R - 0.15)) {
    l.pos[0] = x;
    l.pos[2] = z;
    l.a = 0;
  } else {
    b.x.od = -b.x.od;
    tell(w, "turnback", l.pos);
    // Locked in from both sides: another curve.
    if (l.a > 0) circle(w, l);
    l.a = 0.4;
    pushOut(w.ground, l.pos, R);
  }
  if (l.t >= l.dur) go(l, "wobble", ROLL.wobble + 0.4 * w.tune.ease);
}

function stepS(w: World, i: number): void {
  const b = boss(w);
  const l = letters(b)[i];
  const other = letters(b)[i === S1 ? S2 : S1];
  l.a -= STEP;
  if (l.act === "curl") {
    if (l.dur - l.t > w.tune.commit) point(w, i, WHIP.far);
    if (l.t < l.dur) return;
    go(l, "whip", WHIP.time);
    tell(w, "whip", l.pos);
    const line = findWarning(w, b.x[markOf(i)]);
    for (const u of units(w)) if (u.side === "hero" && line && covers(line, u.pos[0], u.pos[2])) hitHero(w, u, "whip");
    return;
  }
  if (l.act === "whip") {
    if (l.t < l.dur) return;
    calm(w, i);
    b.x.gap = w.tune.attackGap;
    go(l, "sway");
    l.a = right(b, i) ? 3 : WHIP.other;
    other.a = Math.max(other.a, 0.8);
    return;
  }
  // Side by side before the hero. They come close to each other and drift apart, again and again: close is the moment.
  const p = bossPrey(w);
  const pair = awake(other);
  const side = i === S1 ? -1 : 1;
  const apartNow = pair ? 0.75 + 0.75 * (1 + Math.sin(b.t * 1.7)) : 0;
  const mx = pair ? (l.pos[0] + other.pos[0]) / 2 : l.pos[0];
  const mz = pair ? (l.pos[2] + other.pos[2]) / 2 : l.pos[2];
  const h = inView(w, l) ? headingOf(mx - p.pos[0], mz - p.pos[2]) + 0.25 : w.camera;
  const x = p.pos[0] + dirX(h) * 6.5 - dirZ(h) * side * apartNow;
  const z = p.pos[2] + dirZ(h) * 6.5 + dirX(h) * side * apartNow;
  walkTo(w, l, x, z, 3.4);
  l.heading = turnTo(l.heading, headingOf(p.pos[0] - l.pos[0], p.pos[2] - l.pos[2]), 5 * STEP);
  const d = hyp(p.pos[0] - l.pos[0], p.pos[2] - l.pos[2]);
  if (d > WHIP.far - 1 || d < 3 || !mayAttack(w, l)) {
    comeOut(w, l);
    return;
  }
  go(l, "curl", w.tune.grabberWarn + 0.2);
  b.x[markOf(i)] = warnLine(w, l.pos, p.pos[0], p.pos[2], WHIP.w, l.dur).id;
  point(w, i, WHIP.far);
}

function knock(w: World, i: number, act: string, dur: number): void {
  const b = boss(w);
  const l = letters(b)[i];
  calm(w, i);
  b.x.gap = Math.max(b.x.gap, 0.6);
  l.pos[1] = 0;
  go(l, act, dur + w.tune.dizzyMore);
}
const NEAR_S = 2.1;
function hitLetter(w: World, i: number): void {
  const b = boss(w);
  const l = letters(b)[i];
  say(w, { type: "ballHit", unit: idOf(i), pos: at(l.pos), row: ++w.kick.row });
  const j = i === S1 ? S2 : i === S2 ? S1 : -1;
  const other = j < 0 ? undefined : letters(b)[j];
  if (other && !GONE.has(other.act) && other.act !== "tangled" && hyp(other.pos[0] - l.pos[0], other.pos[2] - l.pos[2]) < NEAR_S) {
    knock(w, i, "tangled", TANGLED);
    knock(w, j, "tangled", TANGLED);
    other.seen = w.kick.id;
    b.x.tangled = 1;
    // One knot, at one place.
    other.pos[0] = l.pos[0] + 0.7;
    other.pos[2] = l.pos[2];
    tell(w, "tangle", l.pos);
  } else knock(w, i, "dizzy", DIZZY);
  say(w, { type: "dizzy", unit: idOf(i), pos: at(l.pos) });
}

/** Of letters that stand side by side the thumb takes the one it points at. */
const spots = NAMES.map((_, i): Spot => ({ ...makeSpot(idOf(i)), pick: true }));
const nose = makeSpot(-1);
const none: Spot[] = [];
const some: Spot[] = [];
/** In the word they are a wall with a nose. On his own each one is round. */
const walls: Bulk[] = NAMES.map(() => makeBulk(GAP / 2 + 0.15, 1.6, 1));
const rounds: Bulk[] = NAMES.map(() => makeBulk(0, 1.2));
const solid: Bulk[] = [];
/** From the front, or while he has no breath to turn his belly. */
const belly = (l: Letter, dx: number, dz: number) => l.act !== "skid" && Math.abs(wrap(headingOf(-dx, -dz) - l.heading)) < 1.25;

function noseOpen(b: Boss): boolean {
  if (b.act === "rest" || b.act === "stuck") return true;
  return b.act === "march" && b.t < 1.5 && b.x.tired > 0;
}
const fromFront = (b: Boss, dx: number, dz: number) => dx * dirX(b.heading) + dz * dirZ(b.heading) < -0.25;

export const word: BossRules = {
  intro: 4.2,
  create(w, stage) {
    const p = w.spec.bossStart;
    // After a loss: the letters that went to jail are still there, and in the right order.
    const parts: Letter[] = NAMES.map((id, i) => ({
      id, pos: [p[0], 0, p[2]], heading: Math.PI, act: i < stage - 1 ? "jailed" : "word", t: 0, dur: 0, a: 0, gx: 0, gz: 0, seen: 0,
    }));
    parts.forEach((l, i) => l.act === "jailed" && cell(w, l, i));
    return {
      id: "word", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "rise", t: 0, dur: 1.5, size: 1, solid: 1, parts,
      x: {
        lit: stage - 1, order: 1, clean: 1, free: 5 - stage, nose: 0, left: 1, ox: 0, oz: 0, or: 5, od: 1, tangled: 0, last: -1, m0: 0, m1: 0, m2: 0,
        glue: 0, turn: 0, again: 0, gx: 0, gz: 0, fromX: 0, fromZ: 0, seen: 0, caught: 0, gap: 0, jailed: 0, tired: 0, side: 1,
      },
    };
  },
  begin(w) {
    const b = boss(w);
    if (b.act === "sneeze" || b.act === "rise") march(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const l of letters(b)) l.t += STEP;
    if (b.x.glue > 0) b.x.glue = Math.max(0, b.x.glue - STEP);
    WORD[b.act](w, b);
    knot(w, idOf(S1));
    if (together(b) && b.act !== "rise" && b.act !== "sneeze") line(w);
    b.x.nose = together(b) && noseOpen(b) ? 1 : 0;
    b.solid = together(b) ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.jailed || b.act === "call" || b.act === "rise" || b.act === "sneeze") return none;
    const a = active(w);
    if (together(b)) {
      const s = nose;
      s.x = b.pos[0];
      s.z = b.pos[2];
      s.vx = b.vel[0];
      s.vz = b.vel[2];
      s.r = NOSE;
      s.spin = 0;
      s.sure = b.x.nose > 0 && fromFront(b, b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]);
      some.push(s);
      return some;
    }
    letters(b).forEach((l, i) => {
      if (!awake(l)) return;
      const s = spots[i];
      s.id = idOf(i);
      s.x = l.pos[0];
      s.z = l.pos[2];
      s.vx = s.vz = s.spin = 0;
      s.r = R;
      s.sure = i !== B || !belly(l, l.pos[0] - a.pos[0], l.pos[2] - a.pos[2]);
      if (l.act === "roll") {
        s.vx = 1;
        s.cx = b.x.ox;
        s.cz = b.x.oz;
        s.spin = (b.x.od * ROLL.speed * w.tune.crookSpeed) / b.x.or;
      }
      some.push(s);
    });
    return some;
  },
  bulks(w) {
    solid.length = 0;
    letters(boss(w)).forEach((l, i) => {
      // In the air there is room below him.
      if (GONE.has(l.act) || l.act === BACK.act || l.pos[1] > 0.8) return;
      const s = (l.act === "word" ? walls : rounds)[i];
      s.x = l.pos[0];
      s.z = l.pos[2];
      s.heading = l.heading;
      solid.push(s);
    });
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    const dx = tx - x;
    const dz = tz - z;
    const l0 = hyp(dx, dz) || 1;
    if (b.act === "apart") {
      if (b.x.jailed) return null;
      let hit = false;
      for (let i = 0; i < 4; i++) {
        const l = letters(b)[i];
        if (!awake(l) || l.seen === w.kick.id || distToLine(l.pos[0], l.pos[2], x, z, tx, tz) > R + BALL.r) continue;
        l.seen = w.kick.id;
        if (i === B && belly(l, dx / l0, dz / l0)) {
          say(w, { type: "ballBlocked", pos: at(l.pos), why: "shield" });
          return "blocked";
        }
        hitLetter(w, i);
        hit = true;
      }
      return hit ? "pass" : null;
    }
    if (!together(b) || b.act === "rise" || b.act === "sneeze" || b.act === "stamp" || b.x.seen === w.kick.id) return null;
    if (b.x.nose > 0 && fromFront(b, dx / l0, dz / l0) && distToLine(b.pos[0], b.pos[2], x, z, tx, tz) < NOSE + BALL.r) {
      b.x.seen = w.kick.id;
      say(w, { type: "ballHit", unit: -1, pos: at(b.pos), row: 1 });
      fall(w);
      return "hit";
    }
    if (!letters(b).some((l) => l.act === "word" && distToLine(l.pos[0], l.pos[2], x, z, tx, tz) < 0.7 + BALL.r)) return null;
    b.x.seen = w.kick.id;
    say(w, { type: "ballBlocked", pos: at(b.pos), why: "wall" });
    tell(w, "nose");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.act === "apart") {
      if (b.x.jailed) return false;
      let any = false;
      letters(b).forEach((l, i) => {
        if (!awake(l) || hyp(l.pos[0] - x, l.pos[2] - z) > r + 0.4) return;
        knock(w, i, "glued", BOMB.stick);
        any = true;
      });
      return any;
    }
    if (!together(b) || b.act === "rise" || b.act === "sneeze" || b.act === "stamp" || !letters(b).some((l) => l.act === "word" && hyp(l.pos[0] - x, l.pos[2] - z) < r + 0.3)) return false;
    noMarks(w);
    b.pos[1] = 0;
    b.x.again = 0;
    b.x.glue = 2.8 + w.tune.dizzyMore;
    go(b, "stuck", b.x.glue);
    return true;
  },
  grab(x, z, reach, w) {
    if (boss(w).x.jailed) return null;
    let best = reach + 0.2;
    let found: number | null = null;
    letters(boss(w)).forEach((l, i) => {
      if (!loose(l)) return;
      const d = hyp(l.pos[0] - x, l.pos[2] - z);
      if (d >= best) return;
      best = d;
      // The knot is lifted by its first letter.
      found = idOf(l.act === "tangled" ? S1 : i);
    });
    return found;
  },
  posOf: (w, id) => letters(boss(w))[indexOf(id)].pos,
  turn(w, id, heading) {
    letters(boss(w))[indexOf(id)].heading = heading;
    knot(w, id);
  },
  carried: (w, id) => both(w, id, (l) => go(l, "carried")),
  thrown: (w, id) => both(w, id, (l) => go(l, "flying")),
  plopped(w, id) {
    const act = boss(w).x.tangled && indexOf(id) >= S1 ? "tangled" : "dizzy";
    both(w, id, (l) => {
      l.pos[1] = 0;
      go(l, act, 2.4 + w.tune.dizzyMore);
    });
  },
  refused(w, id) {
    const b = boss(w);
    // One letter for each round. Whoever comes in a moment later comes out again, and the word needs him.
    if (!b.x.jailed && right(b, indexOf(id))) return false;
    both(w, id, (l, i) => comeBack(w, l, i));
    if (id === idOf(S1)) b.x.tangled = 0;
    if (b.x.jailed) return true;
    b.t = Math.min(b.t, Math.max(0, b.dur - BACK.left));
    b.x.clean = 0;
    b.x.last = indexOf(id);
    tell(w, "wrong", letters(b)[b.x.last].pos);
    return true;
  },
  jailed(w, id) {
    const b = boss(w);
    const i = indexOf(id);
    const l = letters(b)[i];
    go(l, "jailed");
    cell(w, l, i);
    b.x.free--;
    b.x.last = i;
    b.x.lit++;
    b.x.jailed = 1;
    w.state.score.stars++;
    tell(w, "letter", l.pos);
    noMarks(w);
    if (b.x.free === 0) {
      if (b.x.clean) w.state.score.stars += 3;
      tell(w, "spelled");
      go(b, "jailed", 2.6);
      tell(w, "end");
      return;
    }
    // Of the knot only one stays in. The trick pays a star more.
    if (i === S1 && b.x.tangled) {
      b.x.tangled = 0;
      w.state.score.stars++;
      comeBack(w, letters(b)[S2], S2);
    }
    // The others jump up with fright, also those who lie there, and then they call each other.
    b.t = Math.max(b.t, b.dur - APART.fright);
    letters(b).forEach((o) => (awake(o) || loose(o)) && jump(o, o.pos[0], o.pos[2]));
    if (letters(b)[S1].act !== "carried") b.x.tangled = 0;
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "apart") {
      // Always about the one who comes next.
      const i = wanted(b);
      const l = letters(b)[i];
      if (loose(l)) return { hint: "grab", at: l.pos };
      if (!awake(l)) return null;
      return { hint: i === B && l.act !== "skid" ? "wall" : "kick", at: l.pos };
    }
    return b.x.nose > 0 ? { hint: "nose", at: b.pos } : null;
  },
};

/** Does it to this letter, and to both S when they are a knot. */
function both(w: World, id: number, f: (l: Letter, i: number) => void): void {
  const b = boss(w);
  const i = indexOf(id);
  const pair = b.x.tangled > 0 && i >= S1;
  f(letters(b)[i], i);
  if (pair) f(letters(b)[i === S1 ? S2 : S1], i === S1 ? S2 : S1);
}
/** The second S of the knot is wherever the first one is. */
function knot(w: World, id: number): void {
  const b = boss(w);
  const [a, c] = [letters(b)[S1], letters(b)[S2]];
  if (!b.x.tangled || indexOf(id) !== S1 || a.act === "tangled") return;
  c.pos[0] = a.pos[0] + Math.cos(a.heading) * 0.7;
  c.pos[1] = a.pos[1];
  c.pos[2] = a.pos[2] + Math.sin(a.heading) * 0.7;
  c.heading = a.heading;
}
/** They sit side by side in the jail and spell the word. */
function cell(w: World, l: Letter, i: number): void {
  const d = w.ground.door;
  const o = (1.5 - i) * 1.5;
  l.pos[0] = d.x - d.nx * 2.4 - d.nz * o;
  l.pos[1] = 0;
  l.pos[2] = d.z - d.nz * 2.4 + d.nx * o;
  l.heading = headingOf(d.nx, d.nz);
}
