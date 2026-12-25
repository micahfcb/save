import { STEP, type Boss, type V3 } from "../../contract.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, turnTo, wrap, hyp } from "../math.ts";
import { blowOut, lampAt, lightLamp } from "../lamps.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

/**
 * The Ghost. Kicks fly through him, except in the light of a lantern or full of sprinkles.
 * The plan: light a lantern, stand in its light, step aside when he swoops. He comes to rest where you stood, in the light. Kick.
 *
 * Acts: rise, show, startled (the intro) / drift, aim, swoop, rest / draw, boo (from stage 2) / inhale, blow (stage 3)
 *       hurt (a kick has counted, one more is needed), stuck, dizzy, carried, flying, jailed, slip.
 * x:    light 1 while a lantern reaches him. glue: seconds of sprinkles left. giggle: seconds since a kick went through, counting down.
 *       turn: number of attacks so far. gx, gz: where he goes. mark: his warning. again: 1 when a second swoop follows.
 *       lamp: place in `props` of the lantern that he blows at (-1 none). fromX, fromZ: start of a slide.
 *       proud: 1 when this swoop has caught somebody. hits: kicks that counted in this stage. seen: the last kick that met him.
 */

const R = 1;
const CARRY_SIZE = 0.32;
/** Smaller each time he has slipped out between the bars. */
const sizeOf = (stage: number) => 1 - 0.12 * (stage - 1);
const SWOOP = { speed: 15, past: 3.2, w: 2.2, hit: 1.5 };
const BOO = { r: 5.2, warn: 0.4 };
const BREATH = 2.4;
const DAZZLED = [0.45, 0.7, 0.9];
const GLUE = 2.5;
/** Kicks in the light until he is dizzy. One is enough at first. Every one makes him smaller, so the progress shows. */
const kicksFor = (w: World, b: Boss) => (w.state.setup.round === 1 && b.stage === 1 ? 1 : 2);
const HURT = 0.62;

type Plan = "swoop" | "boo" | "inhale";
const PLANS: Plan[][] = [["swoop"], ["swoop", "boo"], ["swoop", "inhale", "swoop", "boo"]];

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string) => say(w, { type: "boss", what, pos: at(w.state.boss!.pos), stage: w.state.boss!.stage });
const free = (b: Boss) => b.act !== "hurt" && b.act !== "carried" && b.act !== "flying" && b.act !== "jailed" && b.act !== "slip" && b.act !== "dizzy" && b.act !== "rise";

/** Moves him towards a place. He floats over low things, but never rests inside a house. */
function float(w: World, b: Boss, x: number, z: number, speed: number, near = 0.2): boolean {
  const dx = x - b.pos[0];
  const dz = z - b.pos[2];
  const d = hyp(dx, dz);
  if (d <= near) return true;
  const step = Math.min(d, speed * STEP);
  b.pos[0] += (dx / d) * step;
  b.pos[2] += (dz / d) * step;
  pushOut(w.ground, b.pos, R);
  return false;
}
function face(b: Boss, x: number, z: number, rate = 4): void {
  b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}

function pointSwoop(w: World, b: Boss): void {
  const a = bossPrey(w);
  const dx = a.pos[0] - b.pos[0];
  const dz = a.pos[2] - b.pos[2];
  const d = hyp(dx, dz) || 1;
  const spot: V3 = [b.pos[0] + (dx / d) * (d + SWOOP.past), 0, b.pos[2] + (dz / d) * (d + SWOOP.past)];
  pushOut(w.ground, spot, R);
  b.x.gx = spot[0];
  b.x.gz = spot[2];
  const line = findWarning(w, b.x.mark);
  if (line?.shape.kind !== "line") return;
  line.shape.to[0] = spot[0];
  line.shape.to[2] = spot[2];
}

function startSwoop(w: World, b: Boss): void {
  b.x.mark = 0;
  pointSwoop(w, b);
  b.x.fromX = b.pos[0];
  b.x.fromZ = b.pos[2];
  go(b, "aim", w.tune.bossWarn);
  b.x.mark = warnLine(w, b.pos, b.x.gx, b.x.gz, SWOOP.w, b.dur).id;
}

function attack(w: World, b: Boss): void {
  const plans = PLANS[b.stage - 1];
  let plan = plans[b.x.turn % plans.length];
  b.x.turn++;
  if (plan === "inhale") {
    // Only a burning lantern can be blown out.
    const lit = nearestLit(w, b);
    if (lit < 0) plan = "swoop";
    else {
      b.x.lamp = lit;
      go(b, "drift", 0);
      return;
    }
  }
  if (plan === "boo" && bossPrey(w) !== active(w)) plan = "swoop";
  if (plan === "boo") {
    go(b, "draw", w.tune.bossWarn + BOO.warn);
    b.x.mark = warnRing(w, b.pos[0], b.pos[2], BOO.r, b.dur).id;
    return;
  }
  // From round 2 on he turns round and comes back once.
  b.x.again = w.state.setup.round >= 2 && b.stage >= 2 ? 1 : 0;
  startSwoop(w, b);
}
function nearestLit(w: World, b: Boss): number {
  let best = Infinity;
  let found = -1;
  w.spec.props.forEach((p, i) => {
    const d = hyp(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]);
    if (w.lamps[i] > 0 && d < best) {
      best = d;
      found = i;
    }
  });
  return found;
}
const rest = (w: World, b: Boss, part = 1) => go(b, "rest", (w.tune.bossRest - 0.3 * (b.stage - 1)) * part);
const drift = (w: World, b: Boss) => go(b, "drift", w.tune.bossGap);

/** Whatever he was doing is over, with its sign on the ground. */
function interrupt(w: World, b: Boss): void {
  endWarning(w, b.x.mark);
  b.x.mark = 0;
  b.x.again = 0;
  b.x.lamp = -1;
}

const STEPS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    b.size = Math.min(1, b.t / b.dur) * sizeOf(b.stage);
    if (b.t < b.dur) return;
    b.size = sizeOf(b.stage);
    go(b, "show", 1.4);
    // He floats to the lantern nearest to the heroes. There his trick is seen for the first time.
    const a = active(w);
    let best = Infinity;
    w.spec.props.forEach((p, i) => {
      const d = hyp(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]) + 0.2 * hyp(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]);
      if (d < best) {
        best = d;
        b.x.lamp = i;
      }
    });
  },
  show(w, b) {
    const p = w.spec.props[b.x.lamp];
    face(b, p.pos[0], p.pos[2]);
    float(w, b, p.pos[0], p.pos[2] + 1.4, 6);
    if (b.t < b.dur) return;
    lightLamp(w, p.id);
    go(b, "startled", 1.6);
    tell(w, "startled");
  },
  startled(w, b) {
    if (b.t >= b.dur) float(w, b, w.spec.bossStart[0], w.spec.bossStart[2], 9);
  },
  hurt(w, b) {
    // Off he goes, out of the light, holding his head.
    b.size += (sizeOf(b.stage) * HURT - b.size) * Math.min(1, STEP * 8);
    const a = active(w);
    const dx = b.pos[0] - a.pos[0];
    const dz = b.pos[2] - a.pos[2];
    const d = hyp(dx, dz) || 1;
    float(w, b, b.pos[0] + (dx / d) * 2, b.pos[2] + (dz / d) * 2, 8);
    if (b.t >= b.dur) drift(w, b);
  },
  drift(w, b) {
    const a = active(w);
    // The light dazzles him, less so each time he comes back.
    const slow = b.solid > 0.5 ? DAZZLED[b.stage - 1] : 1;
    if (b.x.lamp >= 0) {
      // On the way to blow out a lantern. He stops just outside its light.
      const p = w.spec.props[b.x.lamp];
      if (w.lamps[b.x.lamp] <= 0) {
        b.x.lamp = -1;
        drift(w, b);
        return;
      }
      const dx = b.pos[0] - p.pos[0];
      const dz = b.pos[2] - p.pos[2];
      const d = hyp(dx, dz) || 1;
      face(b, p.pos[0], p.pos[2]);
      if (float(w, b, p.pos[0] + (dx / d) * (p.r + 1.2), p.pos[2] + (dz / d) * (p.r + 1.2), 4.5 * slow, 0.4) || b.t > 4) {
        go(b, "inhale", BREATH + 0.6 * Math.max(0, w.tune.ease));
        // The ring is no wider than the post: it marks the lantern in danger and reaches no hero.
        b.x.mark = warnRing(w, p.pos[0], p.pos[2], 0.5, b.dur).id;
        tell(w, "inhale");
      }
      return;
    }
    // Six metres before the played hero, where the camera sees him.
    let dx = b.pos[0] - a.pos[0];
    let dz = b.pos[2] - a.pos[2];
    if (Math.abs(wrap(headingOf(dx, dz) - w.camera)) > 0.7) {
      dx = dirX(w.camera);
      dz = dirZ(w.camera);
    }
    const d = hyp(dx, dz) || 1;
    float(w, b, a.pos[0] + (dx / d) * 6, a.pos[2] + (dz / d) * 6, (3.6 + 0.4 * b.stage) * slow, 0.3);
    face(b, a.pos[0], a.pos[2]);
    const seen = Math.abs(wrap(headingOf(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]) - w.camera)) < 0.9;
    // Whoever has hit him already in the intro still gets his attacks only when the fight has begun.
    if (w.state.phase === "boss" && b.t >= b.dur && (seen || b.t > b.dur + 3) && a.act !== "squashed" && (w.state.setup.round > 1 || w.state.warnings.length === 0)) attack(w, b);
  },
  aim(w, b) {
    // The line follows the hero at first, and stops long before the swoop.
    if (b.dur - b.t > w.tune.commit + 0.3) pointSwoop(w, b);
    face(b, b.x.gx, b.x.gz, 6);
    if (b.t < b.dur) return;
    go(b, "swoop", Math.max(0.25, hyp(b.x.gx - b.pos[0], b.x.gz - b.pos[2]) / SWOOP.speed));
    tell(w, "swoop");
  },
  swoop(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fromX + (b.x.gx - b.x.fromX) * k;
    b.pos[2] = b.x.fromZ + (b.x.gz - b.x.fromZ) * k;
    const line = findWarning(w, b.x.mark);
    for (const u of units(w)) {
      if (u.side !== "hero" || !line || !covers(line, u.pos[0], u.pos[2])) continue;
      if (hyp(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]) < SWOOP.hit && hitHero(w, u, "swoop") && u.mind.team) b.x.proud = 1;
    }
    if (k < 1) return;
    endWarning(w, b.x.mark);
    if (b.x.again && b.solid < 0.5) {
      b.x.again = 0;
      startSwoop(w, b);
    } else {
      // He has caught somebody and laughs for a while. That is a moment to breathe, and to kick.
      rest(w, b, b.x.proud ? 1.5 : 1);
      b.x.proud = 0;
    }
  },
  draw(w, b) {
    if (b.t < b.dur) return;
    go(b, "boo", 0.45);
    tell(w, "boo");
    const ring = findWarning(w, b.x.mark);
    for (const u of units(w)) if (u.side === "hero" && ring && covers(ring, u.pos[0], u.pos[2])) hitHero(w, u, "boo");
    endWarning(w, b.x.mark);
    // Round 3: his cry also puts out the lanterns inside the ring.
    if (w.state.setup.round === 3) {
      w.spec.props.forEach((p, i) => {
        if (hyp(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]) < BOO.r) blowOut(w, i);
      });
    }
  },
  boo(w, b) {
    if (b.t >= b.dur) rest(w, b, 0.8);
  },
  inhale(w, b) {
    const i = b.x.lamp;
    if (i >= 0) face(b, w.spec.props[i].pos[0], w.spec.props[i].pos[2], 6);
    if (b.t < b.dur) return;
    endWarning(w, b.x.mark);
    go(b, "blow", 0.5);
    tell(w, "blow");
    if (i >= 0) blowOut(w, i);
    b.x.lamp = -1;
  },
  blow(w, b) {
    if (b.t >= b.dur) rest(w, b, 0.6);
  },
  rest(w, b) {
    const a = active(w);
    face(b, a.pos[0], a.pos[2], 2);
    if (b.t >= b.dur) drift(w, b);
  },
  stuck(w, b) {
    if (b.x.glue <= 0) rest(w, b, 0.2);
  },
  dizzy(w, b) {
    const small = CARRY_SIZE;
    b.size += (small - b.size) * Math.min(1, STEP * 8);
    if (b.t < b.dur) return;
    b.size = sizeOf(b.stage) * (kicksFor(w, b) > 1 ? HURT : 1);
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
    b.x.hits = 0;
    b.x.fromX = b.pos[0];
    b.x.fromZ = b.pos[2];
    go(b, "slip", 1.2);
    tell(w, "slip");
    // Crosser than before: all lights go out, so each stage asks for the light again.
    for (let i = 0; i < w.lamps.length; i++) blowOut(w, i);
  },
  slip(w, b) {
    const d = w.ground.door;
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] = b.x.fromX + (d.x + d.nx * 5 - b.x.fromX) * k;
    b.pos[2] = b.x.fromZ + (d.z + d.nz * 5 - b.x.fromZ) * k;
    b.size = CARRY_SIZE + (sizeOf(b.stage) - CARRY_SIZE) * k;
    if (k >= 1) drift(w, b);
  },
};

const here = [makeSpot(BOSS)];
const body = [makeBulk(0, 1.2)];
const air: Bulk[] = [];
const NOWHERE: Spot[] = [];

export const ghost: BossRules = {
  intro: 5.2,
  whole: true,
  create(w, stage) {
    const p = w.spec.bossStart;
    const b: Boss = {
      id: "ghost", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "rise", t: 0, dur: 1.4, size: 0, solid: 0,
      x: { light: 0, glue: 0, giggle: 0, turn: 0, gx: 0, gz: 0, mark: 0, again: 0, lamp: -1, fromX: 0, fromZ: 0, seen: 0, hits: 0, proud: 0 },
    };
    return b;
  },
  begin(w) {
    const b = w.state.boss!;
    // Whoever has used the light in the intro keeps what he won.
    if (!free(b)) return;
    b.x.lamp = -1;
    drift(w, b);
  },
  step(w) {
    const b = w.state.boss!;
    b.t += STEP;
    if (b.x.glue > 0) b.x.glue = Math.max(0, b.x.glue - STEP);
    if (b.x.giggle > 0) b.x.giggle = Math.max(0, b.x.giggle - STEP);
    STEPS[b.act](w, b);
    b.x.light = free(b) && lampAt(w, b.pos[0], b.pos[2]) >= 0 ? 1 : 0;
    const goal = b.x.light || b.x.glue > 0 || !free(b) ? 1 : 0;
    b.solid += Math.max(-STEP * 6, Math.min(STEP * 10, goal - b.solid));
  },
  spots(w) {
    const b = w.state.boss!;
    if (!free(b)) return NOWHERE;
    const s = here[0];
    s.x = b.pos[0];
    s.z = b.pos[2];
    s.vx = b.vel[0];
    s.vz = b.vel[2];
    s.r = R * b.size;
    // In the dark he can be aimed at, but he gets no mark.
    s.sure = b.solid > 0.5;
    return here;
  },
  bulks(w) {
    const b = w.state.boss!;
    // Dark he is only air.
    if (b.solid <= 0.5 || !(free(b) || b.act === "hurt")) return air;
    body[0].x = b.pos[0];
    body[0].z = b.pos[2];
    body[0].heading = b.heading;
    return body;
  },
  ball(w, x, z, tx, tz) {
    const b = w.state.boss!;
    if (!free(b) || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R * b.size + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.solid <= 0.5) {
      b.x.giggle = 1;
      say(w, { type: "ballBlocked", pos: at(b.pos), why: "ghost" });
      tell(w, "giggle");
      return "through";
    }
    interrupt(w, b);
    b.x.glue = 0;
    pushOut(w.ground, b.pos, 0.8);
    say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 1 });
    b.x.hits++;
    if (b.x.hits < kicksFor(w, b)) {
      go(b, "hurt", 0.8);
      tell(w, "hurt");
      return "hit";
    }
    go(b, "dizzy", 5.5 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "dizzy");
    return "hit";
  },
  bomb(w, x, z, r) {
    const b = w.state.boss!;
    if (!free(b) || hyp(b.pos[0] - x, b.pos[2] - z) > r + R * b.size * 0.6) return false;
    interrupt(w, b);
    b.x.glue = GLUE + w.tune.dizzyMore;
    go(b, "stuck", b.x.glue);
    tell(w, "stuck");
    return true;
  },
  grab(x, z, reach, w) {
    const b = w.state.boss!;
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => w.state.boss!.pos,
  turn(w, _id, heading) {
    w.state.boss!.heading = heading;
  },
  carried(w) {
    w.state.boss!.size = CARRY_SIZE;
    go(w.state.boss!, "carried");
  },
  thrown(w) {
    go(w.state.boss!, "flying");
  },
  plopped(w) {
    // He is still a little dizzy, so one more try is possible.
    const b = w.state.boss!;
    go(b, "dizzy", 2.2 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = w.state.boss!;
    const d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", b.stage >= 3 ? 2.4 : 1.3);
    // In the last stage the heroes hang a lantern in the jail, and he stays.
    tell(w, b.stage >= 3 ? "hang" : "shut");
  },
  hint(w) {
    const b = w.state.boss!;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (!free(b)) return null;
    if (b.solid > 0.5) return { hint: "kick", at: b.pos };
    return { hint: w.lamps.some((l) => l > 0) ? "lure" : "lantern", at: null };
  },
};
