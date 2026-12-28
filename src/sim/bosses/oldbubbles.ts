/** Hold Grab until the line is taut, then release it before the line slips. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, say, setAct, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

const LANES = [-3.25, 3.55, 0.8];
const PULLS = [1, 2, 2];
const WIND = [0.78, 0.91, 1.19];
const SHORE_WIDTH = 5;
const RESTING = new Set(["dizzy", "carried", "flying", "jailed"]);
const boss = (w: World) => w.state.boss!;
const shows = (b: Boss) => b.x.demo || b.x.teach;
const shoreline = (w: World): V3 => {
  const a = active(w);
  return [a.pos[0] + 1.5, 0, a.pos[2] - 2.42];
};
const tell = (w: World, what: string) => say(w, { type: "boss", what, pos: at(boss(w).pos), stage: boss(w).stage });
const lineZ = (b: Boss) => -7.7 + (b.stage - 1) * 4.3 + b.x.bank * 4.3 / PULLS[b.stage - 1];

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function swim(w: World, b: Boss, x: number, y: number, z: number): void {
  const k = Math.min(1, STEP * 4);
  b.pos[0] += (x - b.pos[0]) * k;
  b.pos[1] = y;
  b.pos[2] += (z - b.pos[2]) * k;
  const a = w.byId.get(b.x.actor) ?? active(w);
  b.heading = headingOf(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
}

function placeOnShore(w: World): void {
  const a = active(w);
  a.pos[0] = clamp(a.pos[0], -SHORE_WIDTH, SHORE_WIDTH);
  a.pos[2] = w.spec.heroStart[2];
  a.mind.vx = a.mind.vz = 0;
}

function walkShore(w: World, b: Boss, input: Input): void {
  const a = active(w), [x, z] = input.move;
  const wantsMove = hyp(x, z) > HERO.deadZone;
  const moving = b.act === "swim" && w.state.phase === "boss" && wantsMove;
  const across = x * Math.cos(input.camera) + z * Math.sin(input.camera);
  walk(w, a, moving ? clamp(across, -1, 1) : 0, 0, 6, HERO.brake);
  a.pos[0] = clamp(a.pos[0], -SHORE_WIDTH, SHORE_WIDTH);
  a.pos[2] = w.spec.heroStart[2];
  a.heading = headingOf(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]);
  b.x.steady = Number(!wantsMove && Math.abs(a.mind.vx) < 0.15);
  if (a.act === "idle" || a.act === "move") {
    const act = Math.abs(a.mind.vx) > 0.15 && moving ? "move" : "idle";
    if (a.act !== act) setAct(a, act);
  }
}

function start(w: World, b: Boss): void {
  placeOnShore(w);
  b.x.actor = active(w).id;
  b.x.bank = b.x.charge = b.x.tension = b.x.held = b.x.manual = 0;
  b.x.misses = b.x.short = b.x.coached = 0;
  b.x.demo = b.x.teach = b.x.demoEnd = 0;
  b.x.reset = b.x.steady = 1;
  b.solid = 0;
  b.pos = [LANES[b.stage - 1], 0, lineZ(b)];
  go(b, "swim");
}

function bank(w: World, b: Boss): void {
  const x = b.x;
  tell(w, "reel");
  if (shows(b)) {
    x.demoEnd = 1;
    go(b, "bank", 0.83);
    return;
  }
  x.bank++;
  x.misses = x.short = 0;
  calmDown(w);
  if (x.bank >= PULLS[b.stage - 1]) {
    if (b.stage === 3) {
      go(b, "net", 1.26);
      tell(w, "net");
      return;
    }
    b.stage++;
    x.bank = x.coached = 0;
    gotOn(b);
  }
  go(b, "bank", 0.83);
}

function net(w: World, b: Boss): void {
  const k = clamp(b.t / b.dur, 0, 1);
  const to = shoreline(w);
  const partner = teacherOf(w);
  // The waiting partner meets the fish at the shore. The net still works for a solo hero.
  if (partner && hyp(partner.pos[0] - to[0], partner.pos[2] - to[2]) < 1.4) {
    to[0] = partner.pos[0] - 0.55;
    to[2] = partner.pos[2];
  }
  swim(w, b, to[0], 1.14 * Math.sin(k * Math.PI), to[2]);
  b.x.tension = Math.max(0, 0.85 * (1 - k));
  if (k < 1) return;
  b.pos = to;
  go(b, "dizzy");
  b.solid = 1;
  say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  tell(w, "full");
}

function rod(w: World, b: Boss): void {
  const x = b.x, held = !!x.held;
  const here = LANES[b.stage - 1] * (1 - x.bank / PULLS[b.stage - 1]);
  const z = lineZ(b) + (shows(b) && x.demoEnd ? 1.9 : 0);
  if (b.act === "net") {
    net(w, b);
    return;
  }
  if (b.act === "slip" || b.act === "bank") {
    swim(w, b, here, 0.22 * Math.sin(clamp(b.t / b.dur, 0, 1) * Math.PI), z);
    x.tension = Math.max(0, x.tension - STEP * 2.8);
    if (b.t >= b.dur) go(b, "swim");
    return;
  }
  if (!held) x.reset = 0;
  if (b.act === "swim") {
    swim(w, b, here + Math.sin(w.state.time * 1.43) * 0.8, 0.087 * Math.sin(w.state.time * 4), z);
    x.tension = Math.max(0, x.tension - STEP * 3.4);
    if (held && !x.reset && (shows(b) || x.steady)) {
      x.charge = 0;
      go(b, "reel", WIND[b.stage - 1]);
      tell(w, "cast");
    }
    return;
  }
  if (b.act === "reel") {
    if (b.t < b.dur) {
      if (!held) {
        if (!shows(b)) x.short++;
        x.charge = 0;
        go(b, "swim");
        tell(w, "loose");
        return;
      }
      x.charge = b.t / b.dur;
      x.tension = 0.71 * x.charge;
      swim(w, b, here, 0.14 * Math.sin(b.t * 9), z + 1.36 * x.tension);
      return;
    }
    const jump = shows(b) || b.stage > 1 && x.bank === 0;
    x.charge = 1;
    go(b, jump ? "leap" : "taut", 1.91 + Math.min(3, x.misses) * 0.52);
    tell(w, jump ? "leap" : "taut");
  }
  const k = clamp(b.t / b.dur, 0, 1);
  x.tension = 0.72 + 0.28 * k;
  const jump = b.act === "leap" ? Math.sin(Math.PI * k) : 0;
  swim(w, b, here + 1.48 * jump, jump * 2.3, z + 1 - k * 0.76);
  if (!held) bank(w, b);
  else if (k >= 1) {
    x.misses++;
    x.reset = 1;
    go(b, "slip", 0.94);
    tell(w, "slip");
  }
}

function demonstrate(w: World, b: Boss): void {
  const x = b.x;
  x.held = Number(!x.demoEnd && (b.act === "swim" || b.act === "reel" || b.t < 0.46));
  rod(w, b);
  if (x.teach && x.demoEnd && b.act === "swim") {
    x.actor = active(w).id;
    x.teach = x.demoEnd = x.held = x.tension = x.charge = 0;
  }
}

function lesson(w: World, b: Boss): boolean {
  const x = b.x;
  if (x.teach) {
    if (!x.manual) {
      demonstrate(w, b);
      return true;
    }
    // The child may take over the demonstration with a fresh hold.
    x.actor = active(w).id;
    x.teach = x.demoEnd = x.reset = x.tension = x.charge = 0;
    go(b, "swim");
    return false;
  }
  const helper = teacherOf(w);
  if (b.act !== "swim" || x.manual || x.coached || x.bank || !helper) return false;
  if (!(b.stage === 1 && x.short >= 3) && !wantsLesson(w, b)) return false;
  beginLesson(b);
  x.coached = 1;
  x.actor = helper.id;
  x.reset = x.demoEnd = 0;
  tell(w, "teach");
  demonstrate(w, b);
  return true;
}

export const oldbubbles: BossRules = {
  intro: 5.6,
  progress: ["reel", "net", "full"],
  create(w, stage) {
    placeOnShore(w);
    return {
      id: "oldbubbles", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.85, size: 1, solid: 0,
      x: { ...aidX(), actor: active(w).id, demo: 1, demoEnd: 0, tension: 0, misses: 0, short: 0, coached: 0, bank: 0, charge: 0, held: 0, manual: 0, reset: 0, steady: 1 },
    };
  },
  begin(w) {
    start(w, boss(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && (w.state.phase === "boss" || w.state.phase === "bossIntro") && !RESTING.has(boss(w).act);
    },
    input(w, input) {
      const b = boss(w);
      b.x.manual = Number(!!input.grab);
      walkShore(w, b, input);
      w.stick = null;
    },
    buttons(w) {
      if (w.state.phase === "boss" && boss(w).act !== "net") w.state.grabs = "grab";
    },
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (0.46 - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (b.act === "flying") return;
    if (b.act === "dizzy") {
      stagger(w, b, 1.35, 0.83);
      return;
    }
    b.size = 1;
    if (w.state.phase === "bossIntro") {
      if (b.act === "enter") {
        if (b.t < b.dur || w.state.brief) return;
        b.x.actor = teacherOf(w)?.id ?? active(w).id;
        go(b, "swim");
      }
      demonstrate(w, b);
      return;
    }
    if (w.state.phase !== "boss") return;
    stepAid(w, b);
    if (lesson(w, b)) return;
    b.x.held = b.x.manual;
    rod(w, b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(x - b.pos[0], z - b.pos[2]) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  across(w) {
    const b = boss(w), a = active(w);
    if (RESTING.has(b.act)) return null;
    return b.stage === 3 ? [a.pos[0] + 2.3, 0, a.pos[2] - 2.42] : [a.pos[0] - 1.9, 0, a.pos[2] - 0.8];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    const b = boss(w);
    b.size = 0.46;
    go(b, "flying");
  },
  plopped(w) {
    const b = boss(w);
    b.size = 1;
    go(b, "dizzy");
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
    if (b.x.demo || RESTING.has(b.act) || b.act === "net" || b.act === "bank") return null;
    if (b.act === "taut" || b.act === "leap" || b.x.reset && b.x.held) return { hint: "fish-loose", at: b.pos, first: true };
    return { hint: "fish-reel", at: b.pos, first: true };
  },
};
