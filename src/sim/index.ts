import { hyp } from "./math.ts";
import { HEARTS, MAX_HEROES, STEP, type CreateGame, type GameState, type Input, type LevelSetup, type V3 } from "../contract.ts";
import { WORLDS } from "../worlds/all.ts";
import { createAim } from "./aim.ts";
import { stepQueue } from "./attack.ts";
import { stepBall } from "./ball.ts";
import { stepBombs } from "./bombs.ts";
import { stepEscorts } from "./powers/escort.ts";
import { POWERS, many, readPower, stepPowers } from "./powers/index.ts";
import { createPower } from "./powers/shared.ts";
import { BOSSES } from "./bosses/index.ts";
import { doorWanted, stepFlights } from "./carry.ts";
import { allTurned, choosePartner, mendAll, stepHealth } from "./caught.ts";
import { giveRoles, seats, stepCheerers } from "./crowd.ts";
import { createCheek, readFinger, stepCheek } from "./cheek.ts";
import { stepClear } from "./clear.ts";
import { stepCrooks } from "./crooks/index.ts";
import { stepWarnings } from "./danger.ts";
import { createField } from "./field.ts";
import { createGround } from "./ground.ts";
import { readButton, stepHero } from "./hero.ts";
import { stepHauls } from "./haul.ts";
import { createHints, stepHints } from "./hints.ts";
import { stepDoor } from "./jail.ts";
import { stepLamps } from "./lamps.ts";
import { tableFor } from "./levels/index.ts";
import { stepPals } from "./pals.ts";
import { stepPeppers } from "./peppers.ts";
import { stepPartner } from "./partner.ts";
import { stepTurned } from "./turned.ts";
import { stepProps } from "./props.ts";
import { stepTrail } from "./trail.ts";
import { createRnd } from "./rng.ts";
import { tune, type Tune } from "./tuning.ts";
import { settle, spread, stepCrowd } from "./units.ts";
import { lose, stepPhase } from "./waves.ts";
import { active, addUnit, partnerOf, units, type World } from "./world.ts";

/** A level: a state, and `step(input)` that moves it by 1/60 s. Pure: the same setup and inputs give the same run. */
export const createGame: CreateGame = (setup) => {
  const w = createWorld(setup);
  return { state: w.state, step: (input) => step(w, input) };
};

/** Where the heroes with a name begin, beside the start. */
const NAMED = [[0, 0], [2.2, 0.6], [-2.2, 0.6], [4.3, 1.4], [-4.3, 1.4]];
/** For tests and tools that look behind the state. `trial` changes tuning values for an experiment; the game never uses it. */
export function createWorld(setup: LevelSetup, trial: Partial<Tune> = {}): World {
  const spec = WORLDS[setup.world];
  if (!spec) throw new Error(`Unknown world ${setup.world}`);
  const level = tableFor(setup);
  const waves = level.waves.length;
  const atBoss = setup.from?.bossStage !== undefined;
  const wave = atBoss ? waves + 1 : Math.min(waves, Math.max(1, setup.from?.wave ?? 1));
  const start = spec.heroStart;
  const state: GameState = {
    setup, phase: "intro", time: 0, phaseT: 0, wave: Math.min(wave, waves), waves, units: [], active: 1, partner: null,
    ball: { pos: [start[0], 0.45, start[2] - 0.75], vel: [0, 0, 0], state: "ready", back: 1 },
    bombs: [], patches: [], bombBack: 1, aim: null, button: "kick", target: null, grabs: "none", grabTarget: null, grabProp: null, warnings: [],
    props: spec.props.map((p) => ({ id: p.id, on: p.start ? 1 : 0, left: p.solid ? 1 : 0 })), prop: null,
    boss: null, jail: { inside: 0, door: 0 }, left: 0, score: { stars: 0, tricks: 0, turned: 0, caught: 0, streak: 0 }, hint: null, hintAt: null, sorry: null, turnedBy: null, events: [],
  };
  const ground = createGround(spec);
  const w: World = {
    state, spec, level, ground, field: createField(ground), tune: { ...tune(setup), ...trial }, rnd: createRnd(setup.seed), nextId: 1, looks: 0, byId: new Map(),
    boss: BOSSES[spec.boss] ?? null,
    held: { action: false, grab: false, swap: false, took: false }, press: { left: 0 }, take: { left: 0 }, dart: { id: null, prop: -1, left: 0 }, stick: null, pulls: 0, lies: 0, stale: 0, camera: 0,
    kick: { id: 0, range: 0, gone: 0, row: 0, hit: false, t: 0, dur: 0, by: 0, at: 0 },
    aim: createAim(), power: createPower(), shot: { heading: 0, at: null, key: "", since: -9, picked: "", pickedAt: -9 }, juggle: 0, spin: { turned: 0, soft: false }, wait: { chosen: false, x: 0, z: 0 },
    flights: [], hauls: [], pile: { crook: 0, t: 0, gap: 0 }, attack: { running: 0, gap: 0, next: 0, prey: 0, left: 0, side: 1, last: 0, first: !!setup.first, wall: 0, bold: false, slow: 0 }, door: { shut: 0 }, lonely: 0, long: false, cheek: createCheek(), mercy: 0, trial, cheeky: 0, visit: { id: 0, empty: 0, left: 0 }, seats: seats(spec, ground), clap: 0, bossWas: [0, 0, 0], lamps: spec.props.map(() => 0), turnedOn: spec.props.map((p) => !!p.start), grown: spec.props.map(() => 1), swung: 0, stage: 0, hitAt: -9, hints: createHints(!!setup.first), lead: { at: null, t: 0, next: 0 }, walked: 0,
  };
  if (spec.props.some((p) => p.kind === "pepper")) state.peppers = [];
  if (atBoss && setup.losses > 0 && !BOSSES[spec.boss]?.whole) state.brief = true;
  if (!w.boss) throw new Error(`No rules for the boss ${spec.boss}`);
  const named = setup.team ?? ["lamine", "sprinkle"];
  named.forEach((kind, i) => addUnit(w, "hero", kind, start[0] + NAMED[i][0], 0.9, start[2] + NAMED[i][1]));
  if (named.some((k) => k in POWERS)) state.powers = [];
  // Whoever starts later has the pals who joined in the waves before.
  let pals = Math.max(5 - named.length, setup.pals);
  for (let i = 0; i < wave - 1; i++) pals += level.waves[i].length;
  pals = Math.min(pals, MAX_HEROES - named.length);
  for (let i = 0; i < pals; i++) {
    const side = i % 2 ? 1 : -1;
    const col = Math.floor(i / 2) % 5;
    addUnit(w, "hero", "pal", start[0] + side * (3.2 + col * 1.3), 0.9, start[2] + 0.4 + Math.floor(i / 10) * 1.2);
  }
  state.team = units(w).slice(0, 5).map((u) => u.id);
  for (const u of units(w).slice(0, 5)) {
    u.mind.team = true;
    u.hearts = HEARTS;
  }
  giveRoles(w, true);
  choosePartner(w);
  readButton(w);
  return w;
}

export function step(w: World, input: Input): void {
  const s = w.state;
  // Whoever keeps the list of the last step keeps it unchanged.
  if (s.events.length > 0) s.events = [];
  s.time += STEP;
  const list = units(w);
  before(w);
  for (const u of list) u.t += STEP;
  const over = s.phase === "won" || s.phase === "lost";
  const ballGame = w.boss?.controls?.active(w) ?? false;
  if (!over) {
    readFinger(w, input);
    stepHero(w, input);
  }
  w.field.fill(active(w).pos[0], active(w).pos[2]);
  stepTrail(w);
  if (!ballGame) stepQueue(w);
  for (const u of list) {
    if (u.side !== "hero") continue;
    stepHealth(u);
    if (!ballGame && u.act === "turned") stepTurned(w, u);
  }
  const partner = partnerOf(w);
  if (!over) {
    for (const u of list) if (u.act === "catchAndSlam" && u !== partner) stepPartner(w, u);
    if (partner) stepPartner(w, partner);
    stepPals(w);
    if (many(w)) stepEscorts(w);
    stepCheerers(w);
    stepHauls(w);
    if (!ballGame && (s.phase === "wave" || s.phase === "boss")) stepCrooks(w);
    endActs(w);
    stepCrowd(w);
    spread(w);
  }
  stepWarnings(w);
  if (!ballGame) stepBall(w);
  stepBombs(w);
  stepPowers(w);
  stepFlights(w);
  if (!over && s.phase === "wave") w.level.idea?.step?.(w);
  if (s.boss && w.boss) {
    w.boss.step(w);
    if (!over && s.boss) stepClear(w);
  }
  if (s.boss && s.boss.stage !== w.stage) {
    w.stage = s.boss.stage;
    mendAll(w);
  }
  stepLamps(w);
  stepPeppers(w);
  stepProps(w);
  stepDoor(w, (s.phase === "release" && s.jail.inside === 0) || doorWanted(w));
  if (!over && s.phase !== "release") {
    if (allTurned(w)) lose(w);
  }
  if (!over) {
    stepCheek(w);
    stepPhase(w);
  }
  const floor = s.boss ? w.boss?.controls?.floor : undefined;
  for (const u of units(w)) settle(u, floor?.(w, u));
  after(w);
  if (s.partner !== null && !w.byId.has(s.partner)) choosePartner(w);
  readButton(w);
  readPower(w);
  stepHints(w);
}

/** Short acts of heroes who are not played run out here. */
function endActs(w: World): void {
  for (const u of units(w)) {
    if (u.side === "hero" && u.id !== w.state.active && u.act !== "catchAndSlam" && u.act !== "turned" && u.dur > 0 && u.t >= u.dur) {
      u.act = "idle";
      u.t = 0;
      u.dur = 0;
    }
  }
}

/**
 * `vel` is what really happened in this step, so the picture can blend two steps without a copy:
 * shown place = pos - vel * STEP * (1 - alpha).
 */
function before(w: World): void {
  for (const u of units(w)) {
    const m = u.mind;
    m.px = u.pos[0];
    m.py = u.pos[1];
    m.pz = u.pos[2];
  }
  const b = w.state.boss;
  if (b) for (let i = 0; i < 3; i++) w.bossWas[i] = b.pos[i];
}
function after(w: World): void {
  for (const u of units(w)) real(u.pos, u.vel, u.mind.px, u.mind.py, u.mind.pz);
  const b = w.state.boss;
  if (b) real(b.pos, b.vel, w.bossWas[0], w.bossWas[1], w.bossWas[2]);
}
function real(pos: V3, vel: V3, px: number, py: number, pz: number): void {
  vel[0] = (pos[0] - px) / STEP;
  vel[1] = (pos[1] - py) / STEP;
  vel[2] = (pos[2] - pz) / STEP;
  // A jump to another place is not a movement.
  if (hyp(vel[0], vel[2]) > 45) vel[0] = vel[1] = vel[2] = 0;
}
