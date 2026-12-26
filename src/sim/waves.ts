import { MAX_HEROES, STEP, type Phase } from "../contract.ts";
import { mendAll, rescue } from "./caught.ts";
import { calmDown } from "./cheek.ts";
import { lesson } from "./crooks/shield.ts";
import { giveRoles } from "./crowd.ts";
import { isFree, pushOut } from "./ground.ts";
import { headingOf, wrap, hyp } from "./math.ts";
import { letBe } from "./turned.ts";
import { TIMES } from "./tuning.ts";
import { active, addUnit, at, isTurned, say, setAct, units, type Body, type World } from "./world.ts";

/** The order of a level: intro, waves, the jailed ones say sorry and join, boss, won or lost. */

/**
 * The jailed ones come out together, say sorry together, and join, all within 2 s, however many they are.
 * `slam`: the last one is shut in first. `out`: so long they run, and then they stand in rows before the door. `sorry`: how long they say it.
 */
const RELEASE = { slam: 0.3, out: 0.7, sorry: 1.1, row: 7, wide: 1.25, deep: 1.3, ahead: 3 };

export function setPhase(w: World, phase: Phase): void {
  w.state.phase = phase;
  w.state.phaseT = 0;
}

/** From this much quiet help on (see `ease` in tuning.ts) the waves are smaller. */
const GENTLE = 0.5;
/** So many seconds are very long for one wave. A beginner needs 45. */
const LONG = 75;
export function startWave(w: World, wave: number): void {
  const s = w.state;
  s.wave = wave;
  // A smaller crew after two lost tries, after heroes were turned twice, with `help` -1, or when a wave took very long.
  const crew = ((w.long || w.tune.ease >= GENTLE) && w.level.gentle ? w.level.gentle : w.level.waves)[wave - 1];
  const a = active(w);
  // Near and inside the view first, so there is something to go to. Never in the hero's face.
  const places = w.spec.crookStarts.map((p) => {
    const x = p[0] - a.pos[0];
    const z = p[2] - a.pos[2];
    const d = hyp(x, z);
    return { p, d: d < 8 ? 100 - d : d + 9 * Math.abs(wrap(headingOf(x, z) - w.camera)) };
  });
  places.sort((p, q) => p.d - q.d);
  crew.forEach((kind, i) => {
    const base = places[i % places.length].p;
    const ring = Math.floor(i / places.length);
    let x = base[0];
    let z = base[2];
    for (let tries = 0; ring > 0 && tries < 12; tries++) {
      const h = w.rnd.range(0, Math.PI * 2);
      const r = 1.2 + ring + tries * 0.2;
      x = base[0] + Math.cos(h) * r;
      z = base[2] + Math.sin(h) * r;
      if (isFree(w.ground, x, z, 0.6) && hyp(x - a.pos[0], z - a.pos[2]) > 7) break;
    }
    const u = addUnit(w, "crook", kind, x, 0, z);
    pushOut(w.ground, u.pos, 0.5);
    u.heading = headingOf(a.pos[0] - x, a.pos[2] - z);
  });
  s.left = crew.length;
  s.jail.inside = 0;
  w.lonely = 0;
  calmDown(w);
  w.visit = { id: 0, empty: 0, left: 0 };
  mendAll(w);
  w.attack.next = 0;
  w.attack.gap = 2;
  setPhase(w, "wave");
  w.level.idea?.start(w, wave);
  say(w, { type: "wave", wave });
}

/** Nobody was jailed for LONELY seconds, or no crook was seen for EMPTY seconds: a grabber comes to the hero. He is danger and gift at once, because a missed lunge leaves him flat. */
const LONELY = 45;
const EMPTY = 15;
/** While the crooks are cheeky (cheek.ts) grabbers come every HURRY seconds, until there are MANY. */
const HURRY = 15;
/** Later so often. */
const HURRY_MORE = 8;
const MANY = 3;
/**
 * One more for every MORE seconds that they have been fully cheeky, up to nine more. So nobody who only hammers holds out for ever, and still each hit is only one hit.
 * One crook alone (world 6) is no danger to somebody who only hammers. So there the grabbers come at once at that pace. Whoever plays stays far below HAMMERS (4.4 at most in the tests).
 */
const HAMMERS = 10;
const MORE = 30;
const hammers = (w: World) => w.state.phase === "wave" && w.level.waves[w.state.wave - 1].length === 1 && w.cheek.vain >= HAMMERS;
export function sendHunter(w: World, most = w.cheeky === 1 || hammers(w) ? MANY + Math.min(9, Math.floor(w.cheek.long / MORE)) : 1): void {
  const a = active(w);
  if (units(w).filter((u) => u.kind === "grabber" && u.act !== "jailed" && u.side === "crook").length >= most) return;
  let far = 0;
  let spot = w.spec.crookStarts[0];
  for (const p of w.spec.crookStarts) {
    const d = hyp(p[0] - a.pos[0], p[2] - a.pos[2]);
    if (d > far && d < 18) {
      far = d;
      spot = p;
    }
  }
  addUnit(w, "crook", "grabber", spot[0], 0, spot[2]);
  w.state.left++;
}

/** The spell breaks: whoever was turned is himself again. */
function freeAll(w: World): void {
  for (const u of units(w)) {
    if (u.side !== "hero" || !isTurned(u)) continue;
    letBe(w, u);
    rescue(w, u);
  }
}

export function endWave(w: World): void {
  const s = w.state;
  say(w, { type: "waveDone", wave: s.wave });
  if (s.phaseT > LONG) w.long = true;
  freeAll(w);
  calmDown(w);
  s.warnings.length = 0;
  setPhase(w, "release");
  const out = units(w).filter((u) => u.act === "jailed");
  const d = w.ground.door;
  const rows = Math.ceil(out.length / RELEASE.row);
  out.forEach((u, i) => {
    // mind.gx, gz: where he stands to say sorry. mind.speed: so that all arrive at the same time.
    const row = Math.floor(i / RELEASE.row);
    const inRow = Math.min(RELEASE.row, out.length - row * RELEASE.row);
    const side = ((i % RELEASE.row) - (inRow - 1) / 2) * RELEASE.wide;
    // The first row is the farthest from the door.
    const ahead = RELEASE.ahead + (rows - 1 - row) * RELEASE.deep;
    u.mind.gx = d.x - d.nz * side + d.nx * ahead;
    u.mind.gz = d.z + d.nx * side + d.nz * ahead;
    u.mind.a = 0;
    u.mind.speed = hyp(u.mind.gx - u.pos[0], u.mind.gz - u.pos[2]) / RELEASE.out;
  });
  const middle = RELEASE.ahead + ((rows - 1) * RELEASE.deep) / 2;
  s.sorry = {
    at: [d.x + d.nx * middle, 0, d.z + d.nz * middle], heading: Math.atan2(d.nx, -d.nz), w: Math.min(RELEASE.row, out.length) * RELEASE.wide,
    t: 0, dur: RELEASE.slam + RELEASE.out + RELEASE.sorry, units: out.map((u) => u.id),
  };
}

/** Into the team, or home when it is full. */
function join(w: World, u: Body): void {
  const s = w.state;
  const heroes = units(w).filter((o) => o.side === "hero").length;
  if (heroes >= MAX_HEROES) {
    s.units.splice(s.units.indexOf(u), 1);
    w.byId.delete(u.id);
    return;
  }
  u.side = "hero";
  u.kind = "pal";
  setAct(u, "cheer", 0.7);
  u.mind.think = 0.7;
  u.mind.vx = 0;
  u.mind.vz = 0;
  say(w, { type: "joined", unit: u.id, total: heroes + 1 });
}

/** Out of the jail, sorry, and into the team. */
function stepRelease(w: World): void {
  const s = w.state;
  const m = s.sorry!;
  m.t = s.phaseT;
  if (s.phaseT < RELEASE.slam) return;
  s.jail.door = Math.min(1, s.jail.door + STEP / 0.12);
  if (s.jail.inside > 0) {
    s.jail.inside = 0;
    for (const id of m.units) setAct(w.byId.get(id)!, "move");
  }
  for (const u of units(w)) {
    if (u.side !== "crook" || u.act !== "move") continue;
    // Straight through the door, so nothing is asked about walls.
    const dx = u.mind.gx - u.pos[0];
    const dz = u.mind.gz - u.pos[2];
    const d = hyp(dx, dz);
    const step = u.mind.speed * STEP;
    if (d > step + 1e-6) {
      u.pos[0] += (dx / d) * step;
      u.pos[2] += (dz / d) * step;
      u.heading = headingOf(dx, dz);
      continue;
    }
    u.pos[0] = u.mind.gx;
    u.pos[2] = u.mind.gz;
    setAct(u, "sorry", RELEASE.sorry);
    u.heading = m.heading;
    say(w, { type: "sorry", unit: u.id, pos: at(u.pos) });
  }
  if (s.phaseT >= m.dur) endRelease(w);
}
function endRelease(w: World): void {
  const s = w.state;
  for (const id of s.sorry!.units) {
    const u = w.byId.get(id)!;
    u.pos[0] = u.mind.gx;
    u.pos[2] = u.mind.gz;
    join(w, u);
  }
  s.sorry = null;
  s.jail.inside = 0;
  giveRoles(w);
  if (s.wave < s.waves) startWave(w, s.wave + 1);
  else startBossIntro(w, 1);
}
/** A press: they have joined, and it goes on at once. */
export const skipRelease = (w: World): void => endRelease(w);

export function startBossIntro(w: World, stage: number): void {
  const s = w.state;
  if (s.idea) s.idea = null;
  s.boss = w.boss!.create(w, stage);
  w.bossWas = at(s.boss.pos);
  s.left = 0;
  s.jail.inside = 0;
  setPhase(w, "bossIntro");
  say(w, { type: "boss", what: "rise", pos: at(s.boss.pos), stage });
}
export function startBoss(w: World): void {
  setPhase(w, "boss");
  w.boss!.begin(w);
}
export function lose(w: World): void {
  w.state.warnings.length = 0;
  setPhase(w, "lost");
  say(w, { type: "lost" });
}
export function win(w: World): void {
  const s = w.state;
  freeAll(w);
  s.warnings.length = 0;
  setPhase(w, "won");
  for (const u of units(w)) if (u.side === "hero") setAct(u, "cheer");
  say(w, { type: "won" });
}

/** The clock of the level. */
export function stepPhase(w: World): void {
  const s = w.state;
  s.phaseT += STEP;
  if (s.phase === "intro" && s.phaseT >= TIMES.intro) {
    if (s.setup.from?.bossStage !== undefined) startBossIntro(w, s.setup.from.bossStage);
    else startWave(w, s.wave);
  } else if (s.phase === "wave" && s.left > 0) {
    w.lonely = s.events.some((e) => e.type === "jailed") ? 0 : w.lonely + STEP;
    // Nobody disturbs the lesson of world 6, unless the player only hammers.
    if (!(lesson(w) && !hammers(w)) && (w.lonely >= (w.cheeky === 1 || hammers(w) ? (w.cheek.long > MORE ? HURRY_MORE : HURRY) : LONELY) || w.visit.empty >= EMPTY)) {
      w.lonely = 0;
      w.visit.empty = 0;
      sendHunter(w);
    }
  } else if (s.phase === "wave" && s.left <= 0 && w.flights.length === 0) endWave(w);
  else if (s.phase === "release") stepRelease(w);
  else if (s.phase === "boss" && w.cheeky === 1) {
    // Also a boss gets help against somebody who only hammers.
    w.lonely += STEP;
    if (w.lonely >= HURRY) {
      w.lonely = 0;
      sendHunter(w);
    }
  }
  // One step before `rise` would go on to the show.
  else if (s.phase === "bossIntro" && (s.brief ? (s.boss!.act === "rise" || s.boss!.act === "enter") && s.boss!.t > s.boss!.dur - 1.5 * STEP : s.phaseT >= w.boss!.intro)) startBoss(w);
}
