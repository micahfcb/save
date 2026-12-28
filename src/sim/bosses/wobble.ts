/** Catch the jelly's rhythm, climb three bounces and land on the crown. */
import { HOVER, STEP, type Boss, type V3 } from "../../contract.ts";
import { WOBBLE_CROWN, WOBBLE_ECHO, WOBBLE_ECHO_R, WOBBLE_JELLY, WOBBLE_JELLY_R, WOBBLE_KING } from "../../worlds/jellycastle.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, partnerOf, say, setAct, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const HEIGHT = [1.38, 2.34, 3.36, 5.6];
const BEAT = [1.82, 1.96, 2.1, 1.4];
const CUE = [0.42, 0.44, 0.45];
const TIME = { enter: 0.82, echo: 0.45, splash: 0.55, crown: 0.95 };
const DANGER = { r: 2.35, warn: 1.7, interval: [8.7, 7.8, 7.2] };
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const SMALL = 0.46;
const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts!;
const jelly = (b: Boss) => parts(b)[0];
const echo = (b: Boss) => parts(b)[1];
const crown = (b: Boss) => parts(b)[2];
const playing = (w: World) => w.state.boss?.id === "wobble" && !LIMP.has(w.state.boss.act);
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function mark(p: Part, act: string): void {
  if (p.act === act) return;
  p.act = act;
  p.t = 0;
}
function stopWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function stopBody(u: Body): void {
  if (u.act === "bounce") setAct(u, "idle");
}
function release(w: World, b: Boss): void {
  const u = w.byId.get(b.x.who);
  if (u) stopBody(u);
  const p = w.byId.get(b.x.echoer);
  if (p) stopBody(p);
  b.x.who = b.x.air = b.x.pulse = b.x.glow = b.x.cue = b.x.grade = b.x.launch = b.x.echoer = b.x.echoT = 0;
  mark(jelly(b), "ready");
  mark(crown(b), "closed");
  mark(echo(b), b.stage === 3 ? "ready" : "off");
}
function reveal(b: Boss): void {
  for (let i = 0; i < 3; i++) mark(parts(b)[3 + i], i < b.x.chain ? "lit" : "off");
}
function reset(w: World, b: Boss): void {
  release(w, b);
  b.x.chain = b.x.copy = b.x.elapsed = b.x.used = 0;
  b.x.nextWarn = DANGER.interval[b.stage - 1];
  b.pos = at(WOBBLE_KING);
  jelly(b).pos = at(WOBBLE_JELLY);
  echo(b).pos = at(WOBBLE_ECHO);
  crown(b).pos = [b.pos[0], WOBBLE_CROWN.y, b.pos[2]];
  reveal(b);
}
function startHop(w: World, b: Boss, u: Body): void {
  stopWarning(w, b);
  b.x.who = u.id;
  b.x.chain = 0;
  b.x.air = b.x.grade = b.x.glow = b.x.cue = 0;
  b.x.prevX = jelly(b).pos[0];
  b.x.prevZ = jelly(b).pos[2];
  u.mind.safe = Math.max(0.5, u.mind.safe);
  setAct(u, "bounce");
  mark(jelly(b), "spring");
  go(b, "ready");
  tell(w, "hop", jelly(b).pos);
}
function guidedLeap(w: World, b: Boss, u: Body): void {
  b.x.launch = 1;
  b.x.air = b.x.glow = b.x.pulse = 0;
  b.x.fx = u.pos[0];
  b.x.fz = u.pos[2];
  b.x.lastY = HOVER;
  mark(crown(b), "open");
  mark(jelly(b), "spring");
  tell(w, "launch", jelly(b).pos);
}
function accept(w: World, b: Boss): void {
  if (!b.x.who || b.x.launch || b.x.grade !== 0) return;
  if (b.x.glow) {
    b.x.grade = 1;
  } else {
    b.x.grade = -1;
    tell(w, "low", jelly(b).pos);
  }
}
function startEcho(w: World, b: Boss): void {
  if (b.stage !== 3) return;
  b.x.copy = 1;
  const p = partnerOf(w);
  b.x.echoT = 0;
  mark(echo(b), "spring");
  if (p && isFit(p) && p.act !== "turned" && p.act !== "squashed" && p.carries === undefined && flatDist(p.pos, echo(b).pos) < WOBBLE_ECHO_R + 0.5) {
    b.x.echoer = p.id;
    p.mind.safe = Math.max(p.mind.safe, 0.85);
    setAct(p, "bounce");
  }
  tell(w, "echo", echo(b).pos);
  go(b, "echo", TIME.echo);
}
function stepEcho(w: World, b: Boss): void {
  if (echo(b).act !== "spring") return;
  const p = w.byId.get(b.x.echoer);
  b.x.echoT += STEP;
  const k = Math.min(1, b.x.echoT / 0.77);
  if (p && p.act === "bounce") p.pos[1] = HOVER + 1.5 * 4 * k * (1 - k);
  if (k < 1) return;
  if (p) stopBody(p);
  b.x.echoer = 0;
  mark(echo(b), "ready");
}
function land(w: World, b: Boss, u: Body): void {
  const p = jelly(b);
  u.pos[1] = HOVER;
  if (flatDist(u.pos, p.pos) > WOBBLE_JELLY_R + 0.23) {
    release(w, b);
    b.x.chain = 0;
    reveal(b);
    return;
  }
  if (b.x.grade === 1) {
    b.x.chain++;
    b.x.used++;
    b.x.copy = Math.max(b.x.copy, 0.64);
    reveal(b);
    tell(w, "bounce", p.pos);
    startEcho(w, b);
    if (b.x.chain >= 3) {
      guidedLeap(w, b, u);
      return;
    }
  } else if (b.x.chain > 0 && !b.x.demo) {
    b.x.chain--;
    reveal(b);
    if (b.x.grade === 0) tell(w, "low", p.pos);
  }
  b.x.air = b.x.pulse = b.x.grade = b.x.glow = b.x.cue = 0;
  mark(p, "spring");
}
function hitCrown(w: World, b: Boss, u: Body): void {
  u.pos[1] = WOBBLE_CROWN.y;
  release(w, b);
  mark(crown(b), "hit");
  go(b, "crown-hit", TIME.crown);
  tell(w, "crown", crown(b).pos);
}
function leap(w: World, b: Boss, u: Body): void {
  const k = Math.min(1, b.x.air + STEP / BEAT[3]), y = HOVER + HEIGHT[3] * 4 * k * (1 - k);
  const dest = crown(b).pos;
  const fall = (1 + Math.sqrt(1 - (WOBBLE_CROWN.y - HOVER) / HEIGHT[3])) / 2;
  const into = Math.min(1, k / fall);
  u.pos = [b.x.fx + (dest[0] - b.x.fx) * into, y, b.x.fz + (dest[2] - b.x.fz) * into];
  if (k > 0.5 && b.x.lastY >= WOBBLE_CROWN.y && y <= WOBBLE_CROWN.y && flatDist(u.pos, dest) <= WOBBLE_CROWN.r) {
    hitCrown(w, b, u);
    return;
  }
  b.x.air = k;
  b.x.lastY = y;
}
function stepHop(w: World, b: Boss): void {
  const u = w.byId.get(b.x.who);
  if (!u) return;
  if (!isFit(u) || u.act !== "bounce" || (u.id !== w.state.active && !b.x.teach && !b.x.demo)) {
    release(w, b);
    b.x.chain = 0;
    reveal(b);
    return;
  }
  u.mind.safe = Math.max(0.45, u.mind.safe);
  if (b.x.launch) {
    leap(w, b, u);
    return;
  }
  const p = jelly(b);
  u.pos[0] += p.pos[0] - b.x.prevX;
  u.pos[2] += p.pos[2] - b.x.prevZ;
  b.x.prevX = p.pos[0];
  b.x.prevZ = p.pos[2];
  const k = Math.min(1, b.x.air + STEP / BEAT[b.x.chain]);
  b.x.air = k;
  u.pos[1] = HOVER + HEIGHT[b.x.chain] * 4 * k * (1 - k);
  const start = CUE[b.stage - 1];
  b.x.pulse = clamp((k - (start - 0.14)) / (1 - start + 0.14), 0, 1);
  b.x.glow = Number(k >= start && b.x.grade === 0);
  mark(p, b.x.glow ? "lit" : b.x.pulse > 0 ? "squash" : "spring");
  if (b.x.glow && !b.x.cue) {
    b.x.cue = 1;
    tell(w, "cue", p.pos);
  }
  if (b.x.glow && flatDist(u.pos, p.pos) <= WOBBLE_JELLY_R && ((b.x.demo && !b.x.used) || (b.x.teach && b.stage === 1))) accept(w, b);
  if (k === 1) land(w, b, u);
}
function checkPad(w: World, b: Boss): void {
  if (b.x.who || b.act === "crown-hit") return;
  const p = jelly(b);
  const helper = teacherOf(w);
  const u = b.x.demo || b.x.teach ? helper : active(w);
  if (!u || !isFit(u) || u.act === "squashed" || u.act === "catchAndSlam" || u.carries !== undefined) return;
  if (flatDist(u.pos, p.pos) < WOBBLE_JELLY_R - 0.22) startHop(w, b, u);
}
function warn(w: World, b: Boss): void {
  const p = bossPrey(w).pos, dur = Math.max(1.5, DANGER.warn * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, p[0], p[2], DANGER.r, dur).id;
  b.x.nextWarn = b.x.elapsed + DANGER.interval[b.stage - 1];
  tell(w, "warn", p);
  go(b, "warn", dur);
}
function ready(w: World, b: Boss): void {
  if (w.state.phase !== "boss" || b.x.who) return;
  if (b.stage === 1 && wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach", jelly(b).pos);
    return;
  }
  if (!b.x.teach && !waitsForHim(w, b) && b.x.elapsed >= b.x.nextWarn) warn(w, b);
}
function stepPads(b: Boss): void {
  if (b.stage === 2 && b.act !== "crown-hit") jelly(b).pos[0] = 2.2 * Math.sin(b.x.elapsed * 0.59);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    go(b, "ready");
    tell(w, "land");
  },
  ready,
  echo(_w, b) {
    if (b.t >= b.dur) go(b, "ready");
  },
  warn(w, b) {
    if (b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "splash");
      tell(w, "splash", d.pos);
    }
    stopWarning(w, b);
    go(b, "splash", TIME.splash);
  },
  splash(_w, b) {
    if (b.t >= b.dur) go(b, "ready");
  },
  "crown-hit"(w, b) {
    if (b.t < b.dur) return;
    gotOn(b);
    if (b.stage < 3) {
      b.stage++;
      reset(w, b);
      go(b, "ready");
    } else {
      mark(jelly(b), "off");
      mark(echo(b), "off");
      go(b, "dizzy");
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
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

export const wobble: BossRules = {
  intro: 5.6,
  progress: ["bounce", "crown", "full"],
  action: {
    active: playing,
    press(w) {
      const b = boss(w);
      if (w.state.phase === "boss" && b.x.who === w.state.active) accept(w, b);
    },
    marked(w) {
      const b = boss(w);
      return b.x.glow && b.x.who === w.state.active ? -2 : null;
    },
  },
  create(w, stage) {
    const p = (id: string, pos: V3): Part => ({ id, pos: at(pos), heading: Math.PI, act: "off", t: 0, dur: 0 });
    const b: Boss = {
      id: "wobble", pos: at(WOBBLE_KING), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, demo: 0, ...aidX() },
      parts: [p("main-jelly", WOBBLE_JELLY), p("echo-jelly", WOBBLE_ECHO), p("crown", [0, WOBBLE_CROWN.y, -4.8]),
        p("reveal-0", [0, 1.1, 2.1]), p("reveal-1", [0, 2.25, 0.15]), p("reveal-2", [0, 3.4, -2.1])],
    };
    reset(w, b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = 0;
    reset(w, b);
    go(b, "ready");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of parts(b)) p.t += STEP;
    b.x.copy = Math.max(0, b.x.copy - 1.8 * STEP);
    if (playing(w) && b.act !== "enter") {
      b.x.elapsed += STEP;
      if (w.state.phase === "boss") stepAid(w, b);
      stepPads(b);
      stepEcho(w, b);
      checkPad(w, b);
      stepHop(w, b);
    }
    ACTS[b.act]?.(w, b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w, id) => id === -2 ? jelly(boss(w)).pos : boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  across(w) {
    const b = boss(w);
    if (!playing(w)) return null;
    if (b.x.demo || b.x.teach) return jelly(b).pos;
    if (b.stage === 3) return echo(b).pos;
    return null;
  },
  show(w) {
    const b = boss(w);
    return [b.pos, jelly(b).pos];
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
    if (b.act === "crown-hit" || w.state.phase !== "boss") return null;
    if (b.x.launch) return { hint: "wobble-crown", at: null };
    if (b.x.glow && b.x.who === w.state.active) return { hint: "wobble-bounce", at: null, first: true };
    if (b.x.who) return { hint: b.stage === 3 && b.x.copy > 0.5 ? "wobble-echo" : "wobble-wait", at: null };
    return { hint: "wobble-pad", at: jelly(b).pos };
  },
};
