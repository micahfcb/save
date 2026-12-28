/**
 * Copycat. A fat cat of polished glass who does all that the hero does, as if there were a mirror between them. There is one: a pane of glass on the floor, `mid` and `turn`.
 * Nothing goes through the pane. But on his side lies a cream pie. Walk so that HE steps into it: the pane goes down and he slips out of one accessory.
 *
 * SIZE. About 2.7 m high with his ears, `pos` is the middle on the ground. Size 1, and 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.2     he struts in, and the pane comes up (intro)
 *   THE SHOW, in the intro: copy, cream, clean with `x.demo` 1. He copies the partner, who waves and walks aside, and he walks into the pie
 *   strut 1.3     he walks to his place while the pane comes up at a new place, and a new pie
 *   copy          he is the mirror image of the hero. `x.other` 1: the wrong way round, he goes left when the hero goes right
 *   shine         he stops, holds up a hand mirror, and a beam of light looks for the hero (warning). Then flash 0.4, and he copies again
 *   cream 0.95    the slip wins the round. A ball during the splat can start the spin early
 *   clean 0.8     in the demonstration only, he licks himself clean
 *   ouch 1.4      he spins like a top, and one of his four fine things flies off: hat, monocle, bow tie, and the moustache, which was only stuck on. `x.left` counts without it already
 *   dizzy         none is left: he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he finds his hat again
 *
 * STAGES. 1: the pie lies still. 2: it rolls to and fro on wheels. 3: he does everything the wrong way round. 4: both.
 * HELP. After CLUE seconds two footprints shine on the floor where the hero has to go (`x.clue` 1, `x.gox`, `x.goz`). After about 40 s in vain the partner stands there too (aid.ts).
 *
 * PARTS (boss.parts). One "pie": pos, act none, rise 0.5, sit, splat 0.6.
 *
 * X
 *   left       his fine things, 4 to 0
 *   turn       from the hero to him through the pane, as a heading. The camera looks along it
 *   midx, midz the middle of the pane. pane: 0 down, 1 up
 *   other      1: the wrong way round
 *   side, deep the pie in the measures of the pane: to the right as the camera looks, and behind it
 *   roll       how far the pie rolls to each side, or 0
 *   clue, gox, goz   see HELP
 *   tx, tz     where he looks
 *   m0         id of the warning, or 0
 *   fresh      1: the new pane was not told yet
 *   way        1: the pie is to the right of him as the camera looks, -1: to the left. The sign shows the same side
 *   demo       1 in the show. vx, vz: whom he copies there
 *   clink      seconds since something hit the pane. clinkx, clinkz: where
 *   and those of aid.ts: vain, mash, shows, due, teach
 *
 * EVENTS { type: "boss", what }
 *   rise, pane (it comes up), sink (it goes down), pie, clink (`pos`: something hits the pane), shine, flash, splat, clean, ouch, wake, full (he can be lifted), end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { isFree, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isTurned, partnerOf, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

const R = 1;
const SMALL = 0.5;
/** Hat, monocle, bow tie, moustache. */
export const THINGS = 4;
const TIME = { enter: 1.2, strut: 1.3, flash: 0.4, cream: 0.95, ouch: 1.4, rise: 0.5, splat: 0.6 };
/** The show: she waves, walks, and he slips. Then he licks himself clean. */
const SHOW = { wave: 0.6, walk: 1.25, slip: 1.3, clean: 0.8, from: -2.4, to: 2.9, deep: 3.6, mid: -1.6 };
/** The pane is so wide to each side, and so thick. He keeps away from it, and never goes farther behind it. */
export const PANE = { half: 8, thick: 0.3, /** The middle of a hero stays so far from it: his belly touches the glass. */ belly: 0.86, near: 1.5, deep: 8.5, /** Its middle is so near to the middle of the fair. */ mid: 4.5 };
/** The pie lies so far to the side at most and so deep, and so far from him at the start. */
const PIE = { side: 6, near: 3, deep: 6.6, away: 6, line: 2.3, touch: 1.2 };
/** To each side, and meters in a second. */
const ROLL = { side: 3.6, speed: 1.5 };
const SPEED = 10;
/** Seconds until the footprints shine. */
const CLUE = 11;
/** Seconds of copying before the first beam, and before each one after it. */
const BEAM = { first: 6.5, next: 5, w: 1.9, far: 27 };
const STAGGER = 1.8;

const boss = (w: World) => w.state.boss!;
const pie = (b: Boss) => b.parts![0];
function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

// --- The pane: `side` to the right as the camera looks, `deep` behind it. The hero has a negative `deep`.
const p2 = { side: 0, deep: 0 };
function into(b: Boss, x: number, z: number): typeof p2 {
  const h = b.x.turn;
  const dx = x - b.x.midx;
  const dz = z - b.x.midz;
  p2.side = dx * Math.cos(h) + dz * Math.sin(h);
  p2.deep = dx * dirX(h) + dz * dirZ(h);
  return p2;
}
const spot = { x: 0, z: 0 };
function place(b: Boss, side: number, deep: number): typeof spot {
  const h = b.x.turn;
  spot.x = b.x.midx + Math.cos(h) * side + dirX(h) * deep;
  spot.z = b.x.midz + Math.sin(h) * side + dirZ(h) * deep;
  return spot;
}
/** Where the mirror image of somebody at (x, z) stands. */
function image(b: Boss, x: number, z: number): typeof spot {
  const { side, deep } = into(b, x, z);
  return place(b, clamp(b.x.other ? -side : side, -PANE.half, PANE.half), clamp(-deep, PANE.near, PANE.deep));
}
/** Where the hero has to stand, so that he steps into the pie. */
function goal(b: Boss): typeof spot {
  return place(b, b.x.other ? -b.x.side : b.x.side, -b.x.deep);
}
/** A new pane: across the way that the camera looks, between the hero and the middle, and near to it. */
function lay(w: World, b: Boss): void {
  // The show is always at the same place, so the camera of the entrance knows it.
  if (b.x.demo) {
    b.x.turn = b.x.midx = 0;
    b.x.midz = SHOW.mid;
    tell(w, "pane", [0, 0, SHOW.mid]);
    return;
  }
  const a = active(w).pos;
  let h = w.camera;
  let x = a[0] + dirX(h) * 5.5;
  let z = a[2] + dirZ(h) * 5.5;
  const far = hyp(x, z);
  if (far > PANE.mid) {
    x *= PANE.mid / far;
    z *= PANE.mid / far;
    // He looks away from the middle: the pane comes up on the other side, and the camera comes round.
    if ((x - a[0]) * dirX(h) + (z - a[2]) * dirZ(h) < 3) h = headingOf(x - a[0], z - a[2]);
  }
  b.x.turn = h;
  b.x.midx = x;
  b.x.midz = z;
  b.x.other = b.stage > 2 ? 1 : 0;
  b.x.clue = 0;
}
/** The pie lies away from where he stands now, so that it takes some steps. */
function bake(w: World, b: Boss): void {
  const im = image(b, active(w).pos[0], active(w).pos[2]);
  const me = into(b, im.x, im.z);
  const side0 = me.side;
  const deep0 = me.deep;
  b.x.roll = b.stage % 2 ? 0 : ROLL.side;
  let best = -1;
  for (let i = 0; i < 24; i++) {
    const side = b.x.roll ? 0 : (w.rnd() * 2 - 1) * PIE.side;
    const deep = PIE.near + w.rnd() * (PIE.deep - PIE.near);
    const away = b.x.roll ? Math.abs(deep - deep0) * 2.2 : Math.abs(deep - deep0) < PIE.line && Math.abs(side - side0) < PIE.away ? 0 : hyp(side - side0, deep - deep0);
    const hero = place(b, b.x.other ? -side : side, -deep);
    const ok = isFree(w.ground, hero.x, hero.z, 0.8);
    const his = place(b, side, deep);
    if (!ok || !isFree(w.ground, his.x, his.z, 1)) continue;
    const v = Math.min(away, PIE.away + w.rnd());
    if (v <= best) continue;
    best = v;
    b.x.side = side;
    b.x.deep = deep;
  }
  b.x.rolls = w.rnd() < 0.5 ? 1 : -1;
  b.x.way = b.x.side < side0 ? -1 : 1;
  put(b);
  go(pie(b), "rise", TIME.rise);
}
function put(b: Boss): void {
  const p = pie(b);
  const s = place(b, b.x.side, b.x.deep);
  p.pos[0] = s.x;
  p.pos[2] = s.z;
  p.heading = b.x.turn;
  const g = goal(b);
  b.x.gox = g.x;
  b.x.goz = g.z;
}

// --- What he does

function drop(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** To this place, never faster than he can. */
function walkTo(b: Boss, x: number, z: number, speed: number): number {
  const dx = x - b.pos[0];
  const dz = z - b.pos[2];
  const d = hyp(dx, dz);
  const s = Math.min(d, speed * STEP);
  b.vel[0] = d > 1e-6 ? ((dx / d) * s) / STEP : 0;
  b.vel[2] = d > 1e-6 ? ((dz / d) * s) / STEP : 0;
  b.pos[0] += b.vel[0] * STEP;
  b.pos[2] += b.vel[2] * STEP;
  return d - s;
}
const face = (b: Boss) => b.x.turn + Math.PI;
function lookAt(b: Boss, x: number, z: number): void {
  b.x.tx = x;
  b.x.tz = z;
}
/** His heading is the mirror image of `h`. */
const mirrored = (b: Boss, h: number) => (b.x.other ? h + Math.PI : 2 * b.x.turn + Math.PI - h);
function begin(w: World, b: Boss): void {
  lay(w, b);
  bake(w, b);
  b.x.match = 0;
  b.x.fresh = 1;
  go(b, "strut", TIME.strut);
}
function splat(w: World, b: Boss): void {
  drop(w, b);
  const p = pie(b);
  b.pos[0] = p.pos[0];
  b.pos[2] = p.pos[2];
  b.vel[0] = b.vel[2] = 0;
  // Everybody has to see his face now.
  b.heading = face(b);
  go(p, "splat", TIME.splat);
  b.x.clue = b.x.teach = 0;
  go(b, "cream", b.x.demo ? SHOW.slip : TIME.cream);
  tell(w, "splat");
  tell(w, "sink", [b.x.midx, 0, b.x.midz]);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (w.state.brief) {
      const a = active(w).pos;
      lookAt(b, a[0], a[2]);
      b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), 6 * STEP);
      return;
    }
    if (!b.x.demo) {
      b.x.demo = 1;
      lay(w, b);
      b.x.side = SHOW.to;
      b.x.deep = SHOW.deep;
      b.x.roll = 0;
      put(b);
      go(pie(b), "rise", TIME.rise);
      const v = place(b, SHOW.from, -SHOW.deep);
      b.x.vx = v.x;
      b.x.vz = v.z;
    }
    const im = image(b, b.x.vx, b.x.vz);
    const far = walkTo(b, im.x, im.z, Math.max(SPEED, flatDist(b.pos, [im.x, 0, im.z]) / Math.max(STEP, b.dur - b.t)));
    lookAt(b, b.x.vx, b.x.vz);
    b.heading = turnTo(b.heading, far > 0.5 ? headingOf(b.vel[0], b.vel[2]) : face(b), 9 * STEP);
    if (b.t >= b.dur) go(b, "copy");
  },
  strut(w, b) {
    if (b.x.fresh) {
      b.x.fresh = 0;
      tell(w, "pane", [b.x.midx, 0, b.x.midz]);
      tell(w, "pie", pie(b).pos);
    }
    const a = active(w).pos;
    const im = image(b, a[0], a[2]);
    const far = walkTo(b, im.x, im.z, SPEED);
    pushOut(w.ground, b.pos, R);
    lookAt(b, a[0], a[2]);
    b.heading = turnTo(b.heading, far > 0.6 ? headingOf(b.vel[0], b.vel[2]) : face(b), 10 * STEP);
    if (b.t < b.dur) return;
    b.x.beam = BEAM.first;
    go(b, "copy");
  },
  copy(w, b) {
    let x = b.x.vx;
    let z = b.x.vz;
    let h = b.x.turn;
    const u = active(w);
    if (b.x.demo) {
      const k = clamp((b.t - SHOW.wave) / SHOW.walk, 0, 1);
      const v = place(b, SHOW.from + (SHOW.to - SHOW.from) * k * k * (3 - 2 * k), -SHOW.deep);
      x = b.x.vx = v.x;
      z = b.x.vz = v.z;
    } else {
      x = u.pos[0];
      z = u.pos[2];
      h = u.heading;
      if (wantsLesson(w, b)) beginLesson(b);
      if (b.t > CLUE || b.x.teach) b.x.clue = 1;
      // He has gone round the pane: it comes up anew.
      if (into(b, x, z).deep > 0.5) {
        begin(w, b);
        return;
      }
    }
    const im = image(b, x, z);
    walkTo(b, im.x, im.z, SPEED);
    pushOut(w.ground, b.pos, R);
    lookAt(b, x, z);
    b.heading = turnTo(b.heading, mirrored(b, h), 16 * STEP);
    const p = pie(b);
    // In the reversed mirror the hero and the cat must line up together.
    // The cat can otherwise cut across a rolling pie while catching up.
    const near = hyp(x - b.x.gox, z - b.x.goz) < PIE.touch + 0.45;
    b.x.match = b.x.other && near ? Math.min(1, b.x.match + STEP / 0.48) : 0;
    if (p.act === "sit" && (!b.x.other || b.x.match >= 1) && flatDist(p.pos, b.pos) < PIE.touch) {
      splat(w, b);
      return;
    }
    if (b.x.demo) return;
    // The sign turns round only when the pie is clearly on his other side.
    const more = b.x.side - into(b, b.pos[0], b.pos[2]).side;
    if (Math.abs(more) > 1.2) b.x.way = Math.sign(more);
    b.x.beam -= STEP;
    // Not in the moment when he is about to step into it.
    if (b.x.beam > 0 || flatDist(p.pos, b.pos) < 3.2 || w.state.warnings.length) return;
    const dur = Math.max(1.5, w.tune.bossWarn);
    b.x.m0 = warnLine(w, b.pos, u.pos[0], u.pos[2], BEAM.w, dur).id;
    go(b, "shine", dur + TIME.flash);
    tell(w, "shine");
    aim(w, b);
  },
  shine(w, b) {
    b.vel[0] = b.vel[2] = 0;
    const d = findWarning(w, b.x.m0);
    if (d) {
      if (d.dur - d.t > w.tune.commit) aim(w, b);
      if (d.t < d.dur) return;
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "copycat");
      drop(w, b);
      tell(w, "flash");
    }
    if (b.t < b.dur) return;
    b.x.beam = BEAM.next;
    const t = b.x.since;
    go(b, "copy");
    b.t = t;
  },
  cream(w, b) {
    if (b.t < b.dur) return;
    if (!b.x.demo) return hurt(w, b);
    go(b, "clean", SHOW.clean);
    tell(w, "clean");
  },
  clean(w, b) {
    const a = active(w).pos;
    lookAt(b, a[0], a[2]);
    b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), 6 * STEP);
    if (b.t < b.dur || w.state.phase !== "boss") return;
    begin(w, b);
  },
  ouch(w, b) {
    b.vel[0] = b.vel[2] = 0;
    const a = active(w).pos;
    lookAt(b, a[0], a[2]);
    b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), 6 * STEP);
    if (b.t < b.dur) return;
    if (b.x.left > 0) {
      b.stage = THINGS + 1 - b.x.left;
      begin(w, b);
      return;
    }
    go(b, "dizzy", 7 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, STAGGER, R);
    if (b.t < b.dur) return;
    b.x.left = 1;
    tell(w, "wake");
    begin(w, b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** The beam looks for the hero. */
function aim(w: World, b: Boss): void {
  const d = findWarning(w, b.x.m0);
  if (d?.shape.kind !== "line") return;
  const a = active(w).pos;
  const h = headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
  b.heading = turnTo(b.heading, h, 7 * STEP);
  lookAt(b, a[0], a[2]);
  const far = clamp(flatDist(a, b.pos) + 2, 6, BEAM.far);
  d.pos[0] = b.pos[0] + dirX(b.heading) * R;
  d.pos[2] = b.pos[2] + dirZ(b.heading) * R;
  d.shape.to[0] = b.pos[0] + dirX(b.heading) * far;
  d.shape.to[2] = b.pos[2] + dirZ(b.heading) * far;
}
const up = (b: Boss) => b.act === "copy" || b.act === "shine" || (b.act === "strut" && b.t > b.dur * 0.6);
/** A cream-covered cat sees nothing. */
const open = (b: Boss) => b.act === "cream" && !b.x.demo;
function hurt(w: World, b: Boss): void {
  b.x.left--;
  gotOn(b);
  go(pie(b), "none");
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  go(b, "ouch", TIME.ouch);
  tell(w, "ouch");
}
/** Where a ball from here to there meets the pane, or null. */
function through(b: Boss, x: number, z: number, tx: number, tz: number): typeof spot | null {
  const from = into(b, x, z);
  const d0 = from.deep;
  const s0 = from.side;
  const to = into(b, tx, tz);
  const k = d0 * to.deep < 0 ? d0 / (d0 - to.deep) : Math.abs(to.deep) < BALL.r + PANE.thick ? 1 : -1;
  if (k < 0) return null;
  const side = s0 + (to.side - s0) * k;
  return Math.abs(side) < PANE.half ? place(b, side, 0) : null;
}

const own = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const glass = makeBulk(PANE.half, PANE.belly);
const solid: Bulk[] = [];
const shown: V3[] = [];
const beside: V3 = [0, 0, 0];

export const copycat: BossRules = {
  intro: TIME.enter + SHOW.wave + SHOW.walk + SHOW.slip + SHOW.clean,
  progress: ["splat"],
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    return {
      id: "copycat", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: [{ id: "pie", pos: [p[0], 0, p[2]], heading: 0, act: "none", t: 0, dur: 0 }],
      x: {
        left: THINGS + 1 - stage, turn: w.camera, midx: 0, midz: 0, pane: 0, other: 0, side: 0, deep: 5, roll: 0, rolls: 1, clue: 0, gox: 0, goz: 0, tx: a.pos[0], tz: a.pos[2], m0: 0, beam: BEAM.first, since: 0,
        demo: 0, match: 0, way: 1, fresh: 0, vx: 0, vz: 0, clink: 9, clinkx: 0, clinkz: 0, seen: 0, ...aidX(),
      },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    begin(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.x.clink += STEP;
    stepAid(w, b);
    const p = pie(b);
    p.t += STEP;
    if (p.act === "rise" && p.t >= p.dur) go(p, "sit");
    else if (p.act === "splat" && p.t >= p.dur) go(p, "none");
    if (p.act === "sit" && b.x.roll && b.act === "copy") {
      b.x.side += b.x.rolls * ROLL.speed * STEP;
      if (Math.abs(b.x.side) >= b.x.roll) b.x.rolls = -Math.sign(b.x.side);
      put(b);
    }
    if (b.act === "copy") b.x.since = b.t;
    ACTS[b.act](w, b);
    const pane = b.x.demo ? b.act === "enter" || b.act === "copy" : b.act === "strut" || b.act === "copy" || b.act === "shine";
    b.x.pane = clamp(b.x.pane + (pane ? STEP / 0.7 : -STEP / 0.35), 0, 1);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed") b.size += clamp(1 - b.size, -STEP, STEP);
    b.solid = b.act === "dizzy" || b.act === "cream" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.demo || !(open(b) || up(b) || b.act === "clean" || b.act === "strut")) return some;
    own.x = b.pos[0];
    own.z = b.pos[2];
    own.r = R;
    own.sure = open(b);
    some.push(own);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (["copy", "strut", "shine", "clean", "enter"].includes(b.act)) {
      body.x = b.pos[0];
      body.z = b.pos[2];
      solid.push(body);
    }
    if (up(b) && !b.x.demo) {
      glass.x = b.x.midx;
      glass.z = b.x.midz;
      // Its front is the side of the hero: whoever walks against it is pushed back there, and not through it.
      glass.heading = b.x.turn + Math.PI;
      solid.push(glass);
    }
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.seen === w.kick.id || b.x.demo) return null;
    if (up(b)) {
      const p = through(b, x, z, tx, tz);
      if (p) {
        b.x.seen = w.kick.id;
        clink(w, b, p.x, p.z);
        say(w, { type: "ballBlocked", pos: [p.x, 0.9, p.z], why: "wall" });
        return "blocked";
      }
    }
    if (distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    if (open(b)) {
      b.x.seen = w.kick.id;
      hurt(w, b);
      return "hit";
    }
    if (!up(b) && b.act !== "strut" && b.act !== "clean") return null;
    b.x.seen = w.kick.id;
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (!open(b) || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    hurt(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** The friends never stand before him, nor before the pie. */
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (up(b) || b.act === "cream") shown.push(b.pos);
    return shown;
  },
  /** In the show she is the one whom he copies. In a lesson the partner stands where the hero has to go. */
  across(w, u) {
    const b = boss(w);
    if (b.x.demo && u === partnerOf(w)) {
      beside[0] = b.x.vx;
      beside[2] = b.x.vz;
      return beside;
    }
    if (b.act !== "copy" || !b.x.teach || teacherOf(w) !== u) return null;
    // A step farther from the pane, so that there is room for him.
    beside[0] = b.x.gox - dirX(b.x.turn) * 1.4;
    beside[2] = b.x.goz - dirZ(b.x.turn) * 1.4;
    return beside;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 0.88;
    go(boss(w), "dizzy", 2.4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo) return null;
    if (b.act !== "copy") return null;
    if (b.x.clue) return { hint: "stand", at: [b.x.gox, 0, b.x.goz], first: !friendCaught(w) };
    return { hint: (b.x.other ? "other" : "lead") + (b.x.way < 0 ? "left" : ""), at: pie(b).pos };
  },
};
/** The words ask him to touch a friend who is caught. Until that is done no other sign may stand beside them. */
const friendCaught = (w: World): boolean => { const a = active(w); return units(w).some((u) => u.side === "hero" && isTurned(u) && flatDist(u.pos, a.pos) < 14); };
function clink(w: World, b: Boss, x: number, z: number): void {
  b.x.clink = 0;
  b.x.clinkx = x;
  b.x.clinkz = z;
  tell(w, "clink", [x, 0.9, z]);
}
