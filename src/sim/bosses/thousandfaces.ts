/** Match the portrait one piece at a time. Mister Mask comes near enough for a tickle. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { CAPE_LANDS, CAPE_RETURNS, MASK_COSTUMES } from "../../worlds/dressup.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { cast } from "../ground.ts";
import { clamp, headingOf, hyp, turnTo } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";
import { glide } from "./move.ts";

const WANT = [1, 2, 2];
const PARTS = ["hat", "cape", "specs"] as const;
const HINTS = ["mask-hat", "mask-cape", "mask-specs"] as const;
const PICKUP = 1.2, TOUCH = 2.1, SMALL = 0.5;
const FINISHED = new Set(["dizzy", "carried", "flying", "jailed"]);
type Part = NonNullable<Boss["parts"]>[number];

const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, pos: V3 = boss(w).pos) =>
  say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const showing = (b: Boss) => b.x.demo || b.x.teach;
const right = (b: Boss) => b.x.slot * 2 + WANT[b.x.slot] - 1;
const other = (b: Boss) => b.x.slot * 2 + 1 - (right(b) % 2);
const actor = (w: World, b: Boss) => w.byId.get(b.x.actor);
const choose = (b: Boss, i: number, act: string) => Object.assign(part(b, i), { act, t: 0, dur: 0 });
const nearWardrobe = (b: Boss, u: Body) => [right(b), other(b)].some((i) => flatDist(u.pos, part(b, i).pos) <= 2.1);

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function face(b: Boss, p: V3): void {
  if (flatDist(b.pos, p) > 0.15) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 8 * STEP);
}

function returnToStage(w: World, b: Boss): void {
  const [x, , z] = w.spec.bossStart;
  glide(w, b, x, z, 6.2, 0.35, 0.7);
}

/** Earlier choices stay worn and their places stay matched. */
function outfit(b: Boss): void {
  const slot = b.x.slot = b.stage - 1;
  for (let i = 0; i < PARTS.length; i++) {
    b.x[`want${i}`] = i <= slot ? WANT[i] : 0;
    b.x[`wear${i}`] = i < slot ? WANT[i] : 0;
    for (let j = 0; j < 2; j++) {
      choose(b, 2 * i + j, i < slot && j + 1 === WANT[i] ? "matched" : "ready");
    }
  }
  b.x.touch = -1;
  b.x.demoWrong = 0;
  b.x.near = b.x.tickleFor = 0;
}

function lesson(w: World, b: Boss, u: Body): void {
  outfit(b);
  b.x.actor = u.id;
  go(b, "wait");
}

function dress(w: World, b: Boss, u: Body): void {
  const selected = showing(b) ? [b.x.demoWrong ? right(b) : other(b)] : [right(b), other(b)];
  const picked = selected.find((i) => flatDist(u.pos, part(b, i).pos) <= PICKUP);
  if (picked === undefined) {
    b.x.touch = -1;
    return;
  }
  if (picked === b.x.touch || (!showing(b) && w.stick === null && hyp(u.mind.vx, u.mind.vz) < 0.15)) return;
  b.x.touch = picked;
  const wear = `wear${b.x.slot}`;
  if (b.x[wear] === picked % 2 + 1) return;
  b.x[wear] = picked % 2 + 1;
  choose(b, other(b), "ready");
  tell(w, "dress", part(b, picked).pos);
  if (picked !== right(b)) {
    choose(b, picked, "wrong");
    b.x.demoWrong = 1;
    tell(w, "wrong", part(b, picked).pos);
    return;
  }
  choose(b, picked, "worn");
  b.x.near = 0;
  go(b, "hug");
  tell(w, "match", part(b, picked).pos);
  tell(w, "hug");
}

function gust(w: World, b: Boss, returning = false): void {
  const i = right(b);
  const p = part(b, i);
  [b.x.fromX, , b.x.fromZ] = p.pos;
  const to = returning ? CAPE_RETURNS : CAPE_LANDS;
  [b.x.toX, , b.x.toZ] = to;
  b.x.wind = returning ? 2 : 1;
  go(b, "gust", returning ? 0.58 : 0.84);
  tell(w, returning ? "fetch" : "gust", to);
}

function tickle(w: World, b: Boss, u: Body): void {
  setAct(u, "grab", 0.25);
  choose(b, right(b), "matched");
  b.x.tickleFor = 0;
  if (!showing(b)) calmDown(w);
  go(b, "laugh", showing(b) ? 0.52 : 0.92);
  tell(w, "tickle");
}

function canTickle(w: World): boolean {
  const b = boss(w), u = active(w);
  if (w.state.phase !== "boss" || b.act !== "hug" || showing(b) || b.x.actor !== u.id
    || !isFit(u) || u.act === "squashed" || u.carries !== undefined) return false;
  const x = b.pos[0] - u.pos[0], z = b.pos[2] - u.pos[2], d = hyp(x, z);
  return d <= TOUCH && (d < 0.2 || cast(w.ground, u.pos[0], u.pos[2], x / d, z / d, d, 0.3, "walk") >= d - 0.15);
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    face(b, active(w).pos);
    if (b.t < b.dur || w.state.brief) return;
    const u = teacherOf(w);
    if (w.state.phase === "bossIntro" && b.stage === 1 && u) {
      b.x.demo = 1;
      lesson(w, b, u);
    } else go(b, "show");
  },
  show(w, b) {
    returnToStage(w, b);
    face(b, active(w).pos);
    if (w.state.phase !== "boss" || b.t < b.dur) return;
    if (b.stage === 2 && b.x.wind === 0) gust(w, b);
    else go(b, "wait");
  },
  wait(w, b) {
    if (w.state.phase === "boss" && !showing(b) && !b.x.shown && !nearWardrobe(b, active(w)) && wantsLesson(w, b)) {
      const u = teacherOf(w)!;
      beginLesson(b);
      b.x.shown = 1;
      tell(w, "teach", part(b, right(b)).pos);
      lesson(w, b, u);
    }
    const u = actor(w, b);
    if (!u || !isFit(u) || u.act === "squashed") return;
    returnToStage(w, b);
    face(b, u.pos);
    // If the player still can't find the hats, send both down the runway
    // together. Let them stop to choose without the cards sliding away.
    if (b.stage === 1 && b.x.shown && !showing(b) && b.t > 4 && !nearWardrobe(b,u)) {
      for (const i of [0,1]) {
        const p = part(b,i).pos;
        p[2] += clamp(u.pos[2] - p[2], -STEP * 2, STEP * 2);
        p[2] = clamp(p[2], -7, 12);
      }
    }
    dress(w, b, u);
    if (b.act !== "wait" || showing(b) || b.stage !== 2 || b.x.wind !== 1) return;
    const mate = teacherOf(w);
    if (mate && flatDist(mate.pos, part(b, right(b)).pos) < 0.86) gust(w, b, true);
  },
  gust(_w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    part(b, right(b)).pos = [
      b.x.fromX + (b.x.toX - b.x.fromX) * k,
      Math.sin(Math.PI * k) * (b.x.wind === 1 ? 1.15 : 0.72),
      b.x.fromZ + (b.x.toZ - b.x.fromZ) * k,
    ];
    if (k >= 1) go(b, "wait");
  },
  hug(w, b) {
    const u = actor(w, b);
    if (!u || !isFit(u) || u.act === "squashed") return;
    if (part(b, right(b)).act === "worn" && part(b, right(b)).t >= 0.25) choose(b, right(b), "matched");
    glide(w, b, u.pos[0], u.pos[2], showing(b) ? 7.5 : 5.3, 1.55, 0.7);
    face(b, u.pos);
    if (!showing(b)) {
      if (b.x.tickleFor > 0 && w.stick === null && canTickle(w)) tickle(w, b, u);
      b.x.tickleFor = Math.max(0, b.x.tickleFor - STEP);
      return;
    }
    if (flatDist(b.pos, u.pos) <= TOUCH) b.x.near += STEP;
    if (b.x.near >= 0.34) tickle(w, b, u);
  },
  laugh(w, b) {
    if (b.t < b.dur) return;
    if (showing(b)) {
      const demo = b.x.demo;
      b.x.demo = b.x.teach = 0;
      outfit(b);
      b.x.actor = active(w).id;
      go(b, demo ? "show" : "wait");
      return;
    }
    gotOn(b);
    if (b.stage < 3) {
      b.stage++;
      b.x.shown = 0;
      outfit(b);
      b.x.actor = active(w).id;
      go(b, "show", 0.55);
    } else {
      go(b, "dizzy");
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    }
  },
  dizzy() {},
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

export const thousandfaces: BossRules = {
  intro: 5.7,
  progress: ["match", "tickle"],
  create(w, stage) {
    const b: Boss = {
      id: "thousandfaces", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.55, size: 1, solid: 0,
      x: { actor: active(w).id, demo: 0, wind: 0, shown: 0, ...aidX() },
      parts: MASK_COSTUMES.map((pos, i): Part => ({ id: PARTS[Math.floor(i / 2)], pos: at(pos), heading: 0, act: "ready", t: 0, dur: 0 })),
    };
    outfit(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = 0;
    b.x.actor = active(w).id;
    outfit(b);
    go(b, "show", 0.38);
  },
  step(w) {
    const b = boss(w), a = active(w);
    if (w.state.phase === "boss" && !FINISHED.has(b.act)) {
      stepAid(w, b);
      const u = actor(w, b);
      if (b.x.teach && (!u || !isFit(u) || u === a || nearWardrobe(b, a))) {
        b.x.teach = 0;
        outfit(b);
        b.x.actor = a.id;
        go(b, "wait");
      } else if (!showing(b) && b.x.actor !== a.id && b.act !== "laugh") {
        outfit(b);
        b.x.actor = a.id;
        if (b.act === "hug") go(b, "wait");
      }
    }
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    ACTS[b.act](w, b);
    b.solid = b.act === "dizzy" ? 1 : 0;
  },
  action: {
    active: canTickle,
    press(w) {
      if (!canTickle(w)) return;
      if (w.stick === null) tickle(w, boss(w), active(w));
      else boss(w).x.tickleFor = 0.28;
    },
    marked: () => BOSS,
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    if (b.act === "wait") return [part(b, right(b)).pos, b.pos];
    return [b.pos];
  },
  across(w, u) {
    const b = boss(w);
    if (showing(b) && b.x.actor === u.id && b.act === "wait") {
      return part(b, b.x.demoWrong ? right(b) : other(b)).pos;
    }
    if (b.stage === 2 && b.x.wind === 1 && (b.act === "gust" || b.act === "wait")) return CAPE_LANDS;
    return null;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    const b = boss(w);
    b.size = SMALL;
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
    if (w.state.phase !== "boss" || showing(b)) return null;
    if (b.act === "hug") return { hint: "mask-tickle", at: b.pos, first: true };
    if (b.act === "wait") return { hint: HINTS[b.x.slot], at: part(b, right(b)).pos };
    return null;
  },
};
