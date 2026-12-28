/**
 * Professor Print. A printer on two feet with one big eye, and the eye rides on the printing head. In his belly he prints little helpers, layer by layer, and he is very proud of them.
 * A ball only bounces off him. But he needs the right plastic: carry a spool of ANOTHER colour to him, and his print turns into a mess of noodles that ties him up. Then kick him.
 * The spools and their stands are in ../spools.ts.
 *
 * SIZE. 1 is about 3.4 m high. 0.45 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.7   he is printed himself, from his feet up, by nobody at all. The whole entrance after a loss
 *   SHOW, in the intro, `x.demo` 1: the partner brings him a spool, he prints noodles and is tied up, and he pulls himself free
 *   still       between two things
 *   walk        to another plate
 *   print       he prints a helper in his belly. `b.t / b.dur` is how much of it is there
 *   pop 0.7     the helper jumps out of the belly. When it lands it is a real one
 *   ribbon      a line on the floor (warning, `dur` less 0.5), then a band of plastic shoots along it. From stage 3 on a second one follows
 *   load 0.6    a spool flies onto his pin
 *   yum 1.1     it was his own colour. He is glad, and the next helper is ready very fast
 *   spag 1.9    it was another colour: noodles instead of layers, and his eye gets bigger and bigger
 *   noodle 6.5  he is tied up in a noodle that looks like himself. KICK HERE. A bomb counts too
 *   hurt 1      the kick has hit
 *   free 0.9    nobody has kicked: he sucks the noodles in
 *   rev 1.3     the next stage begins: a new spool, and he shuts his lid
 *   dizzy       he can be lifted. Then carried, flying, jailed
 *
 * STAGES. 1: two spools, one is another colour than his. 2: a lid lies over his pin. A kick opens it for some seconds. 3: three spools, two of them are like his, and he prints fast.
 * HELP. aid.ts: after some time in vain he holds still with his lid open, and the partner carries the right spool to him.
 *
 * PARTS. 0 to 2 the spools, 3 and 4 the small printers of the waves, which sleep now (see ../spools.ts).
 *
 * X
 *   m0         id of the warning, or 0. hx, hz: where the band goes
 *   demo       1 in the show
 *   lid        1: it is shut. open: seconds until it shuts again
 *   at         the plate where he stands or goes to
 *   fast       1: the next helper comes at once
 *   toy        1: there are enough helpers, and what he prints is only a rubber duck
 *   bare       1: he has a new color, and the spools come when his next print is ready
 *   made       helpers that he has printed
 *   again      bands that still follow
 *   mess       so often it has worked
 *   seen, side own memory: the last kick, way round something
 *   color, c0 c1 c2, held, who, fits     see ../spools.ts
 *   vain, mash, shows, due, teach        see ../aid.ts
 *
 * EVENTS { type: "boss", what }
 *   rise, walk, print (he begins one), pop, made (`pos`, it is out), toy (a duck is out), warn, ribbon (`pos`, the band flies), pat (a ball in vain), lid (a kick has opened it), shut, clack (a spool against the shut lid),
 *   yum, spag, noodle, hurt, free, rev, wake, full (he can be lifted), teach, end. And those of the spools: spool, deal, slip, load
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { clearSpools, deal, isOdd, loadSpool, nameOf, nextColor, oddOne, spoolAt, spoolParts, spoolX, stepSpools, takeSpool, type Rig } from "../spools.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { PLATES } from "../../worlds/printlab.ts";
import { BOSS, active, addUnit, at, flatDist, isAwake, partnerOf, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";

const R = 1.5;
const SMALL = 0.45;
/** So near the hero has to come with a spool. Nobody has to aim. */
const TOUCH = 3.2;
/** Where his pin is, for a spool that flies to it. */
const PIN = 4;
const TIME = { enter: 1.7, pause: 0.5, pop: 0.7, load: 0.6, yum: 1.1, spag: 1.9, noodle: 6.5, hurt: 1, free: 0.9, rev: 1.3 };
const SHOW = { whole: 6, spag: 1.3, noodle: 1.1 };
const RIBBON = { warn: 1.6, after: 0.5, w: 2.4, long: 30, follow: 2.2 };
const WALK = 3.4;
/** print: seconds for a helper. crew: so many may run about. lid: seconds that it stays open, 0 when there is none. */
const STAGES = [
  { print: 4.6, crew: 1, lid: 0, spools: 2, bands: 1 },
  { print: 4, crew: 2, lid: 5, spools: 2, bands: 1 },
  { print: 2.6, crew: 2, lid: 4.5, spools: 3, bands: 2 },
];
const STAGGER = 1.6;

const boss = (w: World) => w.state.boss!;
const rigOf = (b: Boss) => b as unknown as Rig;
const stageOf = (b: Boss) => STAGES[clamp(b.stage, 1, 3) - 1];
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
/** He can be given a spool. */
const HUNGRY = new Set(["still", "walk", "print", "pop", "ribbon"]);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function lookAt(b: Boss, x: number, z: number, rate = 4): void {
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
const lookAtHero = (w: World, b: Boss, rate?: number) => lookAt(b, active(w).pos[0], active(w).pos[2], rate);

// --- The band of plastic

/** From him through the hero and far behind him: standing far away is no way out, a step to the side is. */
function aimBand(w: World, b: Boss, first: boolean): void {
  const d = findWarning(w, b.x.m0);
  const p = bossPrey(w).pos;
  if (first || !d) {
    b.x.hx = p[0];
    b.x.hz = p[2];
  } else {
    const dx = p[0] - b.x.hx;
    const dz = p[2] - b.x.hz;
    const k = Math.min(1, (RIBBON.follow * STEP) / (hyp(dx, dz) || 1));
    b.x.hx += dx * k;
    b.x.hz += dz * k;
  }
  if (d?.shape.kind !== "line") return;
  const h = headingOf(b.x.hx - b.pos[0], b.x.hz - b.pos[2]);
  d.shape.to[0] = b.pos[0] + dirX(h) * RIBBON.long;
  d.shape.to[2] = b.pos[2] + dirZ(h) * RIBBON.long;
}
function ribbon(w: World, b: Boss): void {
  const dur = Math.max(1.4, RIBBON.warn * (w.tune.bossWarn / 1.6));
  go(b, "ribbon", dur + RIBBON.after);
  b.x.m0 = warnLine(w, b.pos, b.pos[0], b.pos[2] + 1, RIBBON.w, dur).id;
  aimBand(w, b, true);
  tell(w, "warn");
}
function dropWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- The spools

/** His next color. The spools come when his first print with it is ready, so that everybody has watched it grow. */
function setStage(b: Boss): void {
  const s = stageOf(b);
  b.x.lid = s.lid ? 1 : 0;
  b.x.open = 0;
  nextColor(rigOf(b));
  b.x.bare = 1;
}
function openLid(w: World, b: Boss): void {
  b.x.lid = 0;
  b.x.open = stageOf(b).lid * (1 + 0.25 * Math.max(0, w.tune.ease)) + (b.x.shows ? 3 : 0);
  tell(w, "lid");
}
function stepLid(w: World, b: Boss): void {
  if (b.x.open <= 0) return;
  // It stays open while somebody stands before him with a spool.
  const near = b.x.held && flatDist(active(w).pos, b.pos) < 5;
  if (!near) b.x.open -= STEP;
  if (b.x.open > 0) return;
  b.x.lid = 1;
  tell(w, "shut");
}
/** A hero with a spool has come to him. */
function feed(w: World, b: Boss): void {
  if (!b.x.held || !HUNGRY.has(b.act)) return;
  const u = w.byId.get(b.x.who);
  if (!u || flatDist(u.pos, b.pos) > TOUCH) return;
  if (b.x.lid && !b.x.teach && !b.x.demo) {
    if (b.x.clack <= 0) tell(w, "clack");
    b.x.clack = 1.2;
    return;
  }
  dropWarning(w, b);
  loadSpool(w, rigOf(b));
  go(b, "load", TIME.load);
  b.x.again = 0;
}
/** In the show and in a lesson the partner carries the spool: first to it, then to him. */
const mateOf = (w: World, b: Boss) => (b.x.demo ? partnerOf(w) : b.x.teach ? teacherOf(w) : undefined) ?? undefined;
function mateBrings(w: World, b: Boss): void {
  const u = mateOf(w, b);
  const i = oddOne(rigOf(b));
  if (!u || b.x.held || i < 0) return;
  if (flatDist(rigOf(b).parts[i].pos, u.pos) < 1.7) takeSpool(w, rigOf(b), i, u.id);
}
const crew = (w: World) => units(w).filter((c) => isAwake(c)).length;
/** The helper climbs out of his belly. */
function make(w: World, b: Boss): void {
  const u = addUnit(w, "crook", b.x.made % 3 === 2 ? "dasher" : "sneak", b.pos[0] + dirX(b.heading) * (R + 0.7), 0, b.pos[2] + dirZ(b.heading) * (R + 0.7));
  pushOut(w.ground, u.pos, 0.5);
  u.heading = b.heading;
  w.state.left++;
  b.x.made++;
  tell(w, "made", u.pos);
}
function hit(w: World, b: Boss): void {
  gotOn(b);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  go(b, "hurt", TIME.hurt);
  tell(w, "hurt");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur || w.state.brief) return;
    go(b, "still", 9);
  },
  still(w, b) {
    lookAtHero(w, b);
    if (b.x.demo || b.x.teach) {
      // The show has to end in time. If the partner has a long way, he throws.
      if (b.x.demo && w.state.phaseT > SHOW.whole - 3.3 && b.x.held) {
        loadSpool(w, rigOf(b));
        go(b, "load", TIME.load);
      }
      return;
    }
    if (b.t < b.dur || w.state.phase !== "boss" || waitsForHim(w, b)) return;
    if (wantsLesson(w, b) && !b.x.held && oddOne(rigOf(b)) >= 0) {
      beginLesson(b);
      tell(w, "teach");
      return;
    }
    // To the plate that is neither his own nor beside the hero.
    const a = active(w).pos;
    let far = -1;
    let to = b.x.at;
    PLATES.forEach((p, i) => {
      const d = Math.min(7, hyp(p[0] - a[0], p[2] - a[2])) + w.rnd();
      if (i === b.x.at || d <= far) return;
      far = d;
      to = i;
    });
    b.x.at = to;
    go(b, "walk", 4);
    tell(w, "walk");
  },
  walk(w, b) {
    const p = PLATES[b.x.at];
    lookAt(b, p[0], p[2], 5);
    glide(w, b, p[0], p[2], WALK, 0.1, R);
    if (flatDist(b.pos, p) > 0.4 && b.t < b.dur) return;
    // Enough helpers: then he prints a rubber duck, because he cannot stop.
    b.x.toy = crew(w) >= stageOf(b).crew ? 1 : 0;
    go(b, "print", b.x.fast ? 1.3 : stageOf(b).print);
    b.x.fast = 0;
    tell(w, "print");
  },
  print(w, b) {
    lookAtHero(w, b, 2);
    if (b.t < b.dur) return;
    go(b, "pop", TIME.pop);
    tell(w, "pop");
    if (!b.x.bare) return;
    b.x.bare = 0;
    deal(w, rigOf(b), stageOf(b).spools);
  },
  pop(w, b) {
    if (b.t < b.dur) return;
    if (b.x.toy) tell(w, "toy");
    else make(w, b);
    b.x.again = stageOf(b).bands - 1;
    ribbon(w, b);
  },
  ribbon(w, b) {
    const d = findWarning(w, b.x.m0);
    if (d) {
      if (d.dur - d.t > w.tune.commit + 0.5) aimBand(w, b, false);
      lookAt(b, d.shape.kind === "line" ? d.shape.to[0] : 0, d.shape.kind === "line" ? d.shape.to[2] : 0, 6);
      if (d.t < d.dur) return;
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "ribbon");
      tell(w, "ribbon", d.shape.kind === "line" ? d.shape.to : d.pos);
      dropWarning(w, b);
    }
    if (b.t < b.dur) return;
    if (b.x.again > 0) {
      b.x.again--;
      ribbon(w, b);
    } else go(b, "still", TIME.pause + 0.5 * w.tune.bossRest);
  },
  load() {},
  yum(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur) return;
    deal(w, rigOf(b), stageOf(b).spools);
    b.x.fast = 1;
    go(b, "still", 0.1);
  },
  spag(w, b) {
    lookAtHero(w, b, 2);
    if (b.t < b.dur) return;
    go(b, "noodle", b.x.demo ? SHOW.noodle : TIME.noodle + (b.x.shows ? 2.5 : 0) + w.tune.dizzyMore);
    b.x.mess++;
    b.x.teach = 0;
    w.stale = 0;
    tell(w, "noodle");
  },
  noodle(w, b) {
    lookAtHero(w, b, 1.5);
    if (b.t < b.dur) return;
    go(b, "free", TIME.free);
    tell(w, "free");
  },
  free(w, b) {
    if (b.t < b.dur) return;
    if (!b.x.demo) setStage(b);
    go(b, "still", b.x.demo ? 9 : TIME.pause);
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      setStage(b);
      go(b, "rev", TIME.rev);
      tell(w, "rev");
      return;
    }
    go(b, "dizzy", 7 + (b.x.shows ? 3 : 0) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  rev(_w, b) {
    if (b.t >= b.dur) go(b, "still", 0.2);
  },
  dizzy(w, b) {
    stagger(w, b, STAGGER, R);
    if (b.t < b.dur) return;
    tell(w, "wake");
    setStage(b);
    go(b, "still", TIME.pause);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const bulk = makeBulk(0, R);
const bulks: Bulk[] = [];
const pin: V3 = [0, 0, 0];
const place: V3 = [0, 0, 0];
/** A kick at the lid is worth it: it is shut, and the right spool is in his hands. */
const lidPays = (b: Boss) => b.x.lid === 1 && b.x.held > 0 && isOdd(rigOf(b), b.x.held - 1) && HUNGRY.has(b.act);

/** A ball or a bomb has met him. */
function met(w: World, b: Boss): "hit" | "blocked" {
  if (b.act === "noodle") {
    hit(w, b);
    return "hit";
  }
  if (b.x.lid && HUNGRY.has(b.act)) {
    const pays = lidPays(b);
    openLid(w, b);
    return pays ? "hit" : "blocked";
  }
  tell(w, "pat");
  return "blocked";
}

export const printer: BossRules = {
  intro: SHOW.whole,
  progress: ["spag"],
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    const b: Boss = {
      id: "printer", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, hx: 0, hz: 0, demo: 0, lid: 0, open: 0, at: 0, fast: 0, toy: 0, bare: 0, made: 0, again: 0, mess: 0, clack: 0, seen: 0, side: 1, ...spoolX(), ...aidX() },
      parts: spoolParts(),
    };
    if (w.state.brief) return b;
    nextColor(rigOf(b));
    deal(w, rigOf(b), 2);
    b.x.demo = 1;
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    b.x.mess = 0;
    setStage(b);
    go(b, "still", TIME.pause);
  },
  step(w) {
    const b = boss(w);
    const rig = rigOf(b);
    b.t += STEP;
    stepAid(w, b);
    pin[0] = b.pos[0];
    pin[1] = PIN * b.size;
    pin[2] = b.pos[2];
    b.x.clack = Math.max(0, b.x.clack - STEP);
    if (b.x.demo || b.x.teach) mateBrings(w, b);
    stepLid(w, b);
    feed(w, b);
    if (stepSpools(w, rig, pin) && b.act === "load") {
      if (b.x.fits) {
        go(b, "yum", TIME.yum);
        tell(w, "yum");
      } else {
        clearSpools(rig);
        go(b, "spag", b.x.demo ? SHOW.spag : TIME.spag);
        tell(w, "spag");
      }
    }
    ACTS[b.act](w, b);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed") {
      b.size = 1;
      keepOpen(w, b.pos);
      pushOut(w.ground, b.pos, R);
    }
    b.solid = b.act === "noodle" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (LIMP.has(b.act) || b.act === "enter" || b.act === "hurt" || b.x.demo) return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    bodySpot.sure = b.act === "noodle" || lidPays(b);
    some.push(bodySpot);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    bulks.length = 0;
    if (LIMP.has(b.act) || b.act === "enter") return bulks;
    bulk.x = b.pos[0];
    bulk.z = b.pos[2];
    bulks.push(bulk);
    return bulks;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.x.demo || b.act === "hurt" || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    const r = met(w, b);
    if (r === "blocked") say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return r;
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.x.demo || b.act === "hurt" || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    return met(w, b) === "hit";
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    return b.x.demo || b.x.teach || LIMP.has(b.act) ? null : spoolAt(w, rigOf(b), x, z, reach);
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : rigOf(boss(w)).parts[-2 - id].pos),
  pull: (w, id) => id !== BOSS && takeSpool(w, rigOf(boss(w)), -2 - id, w.state.active),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** In the show and in a lesson the partner goes to the right spool, and with it to him. */
  across(w) {
    const b = boss(w);
    if (!(b.x.demo || b.x.teach) || w.state.brief) return null;
    const i = oddOne(rigOf(b));
    if (!b.x.held && i < 0) return null;
    const p = b.x.held ? b.pos : rigOf(b).parts[i].pos;
    // Beside him, so that everybody sees his belly.
    place[0] = p[0] + (b.x.held ? Math.sign(place[0] || 1) * 2 : 0);
    place[2] = p[2] + (b.x.held ? 1.1 : 0);
    return place;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 2.6 + w.tune.dizzyMore);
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
    if (b.x.demo || b.x.teach) return null;
    if (b.act === "noodle") return { hint: "kick", at: b.pos, first: true };
    if (!HUNGRY.has(b.act)) return null;
    const rig = rigOf(b);
    if (b.x.held && isOdd(rig, b.x.held - 1)) return { hint: b.x.lid ? "lid" : `feed-${nameOf(rig, b.x.held - 1)}`, at: b.pos, first: true };
    const i = oddOne(rig);
    return i < 0 ? null : { hint: nameOf(rig, i), at: [rig.parts[i].pos[0], 0, rig.parts[i].pos[2]] };
  },
};
