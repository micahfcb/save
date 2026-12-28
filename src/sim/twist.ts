import { STEP, type Boss, type V3 } from "../contract.ts";
import { COOKIE_Z, PAD_SIDE, TURN_STEP } from "../worlds/cookiecanyon.ts";
import { clamp } from "./math.ts";
import { active, at, flatDist, isFit, partnerOf, say, type Body, type World } from "./world.ts";

type Part = NonNullable<Boss["parts"]>[number];
export type CookieRig = { parts: Part[]; x: Record<string, number> };
export const BRACE = 0, TWIST = 1, FINISH = 2, LEFT = 3, RIGHT = 4, MILK = 5;
export const WEDGE = -2;
const READY_R = 1.46, STAY_R = 2.0, TURN_R = 1.64;
const SIDE = [-1, 1, -1], DIR = [1, -1, -1];

export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}
export function mark(p: Part, act: string): void { if (p.act !== act) go(p, act); }

export function cookieRig(stage: number, wave = false): CookieRig {
  const side = SIDE[stage - 1], dir = DIR[stage - 1], z = wave ? 3.05 : COOKIE_Z, x = side * (wave ? 3.7 : PAD_SIDE);
  const reveal = wave || stage === 1 ? 1 : 0;
  const part = (id: string, x: number, y: number, z: number, act: string): Part => ({ id, pos: [x, y, z], heading: 0, act, t: 0, dur: 0 });
  return {
    parts: [
      part("brace", x, 0, z, "ready"), part("twist", -x, 0, z, "ready"),
      part("finish", -x * 0.82, 0, z + TURN_STEP * dir, reveal ? "arrow" : "hidden"),
      part("wafer-left", -0.62, 0, z, "joined"), part("wafer-right", 0.62, 0, z, "joined"),
      part("milk", 0, 0, z, "hidden"),
    ],
    x: { side, dir, reveal, anchor: -1, brace: -1, grip: -1, armed: 0, turn: 0, split: 0, waits: 0, done: 0 },
  };
}

export function cookieEvent(w: World, what: string, pos: V3): void {
  say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });
}

export function readyHero(u: Body | null | undefined): u is Body {
  return !!u && isFit(u) && u.act !== "squashed" && u.carries === undefined;
}

export function arm(w: World, g: CookieRig, by: number): void {
  g.x.armed = 1;
  g.x.anchor = g.x.brace = by;
  mark(g.parts[BRACE], "held");
  cookieEvent(w, "brace", g.parts[BRACE].pos);
}

export function wedge(w: World, g: CookieRig): void {
  g.x.brace = WEDGE;
  mark(g.parts[BRACE], "wedge");
  cookieEvent(w, "wedge", g.parts[BRACE].pos);
}

function holdBrace(w: World, g: CookieRig, practice: boolean, assist: boolean): void {
  const a = active(w), mate = partnerOf(w), atBrace = g.parts[BRACE].pos;
  const holds = (u: Body | null | undefined, r: number) => readyHero(u) && flatDist(u.pos, atBrace) < r;
  if (!g.x.armed) {
    if (holds(a, READY_R)) arm(w, g, a.id);
    else if (assist && holds(mate, READY_R)) arm(w, g, mate!.id);
    else return;
  }
  if (g.x.brace === WEDGE) return;
  if (practice || !readyHero(mate)) {
    wedge(w, g);
    return;
  }
  const old = w.byId.get(g.x.brace);
  if (!holds(old, STAY_R)) {
    if (holds(mate, READY_R)) g.x.brace = mate.id;
    else if (holds(a, READY_R)) g.x.brace = a.id;
    else g.x.brace = -1;
  }
  mark(g.parts[BRACE], g.x.brace < 0 ? "ready" : "held");
  if (g.x.brace < 0 || g.x.brace === a.id) g.x.waits += STEP;
  else g.x.waits = 0;
  if (g.x.waits > 7.6) wedge(w, g);
}

function clearGrip(g: CookieRig): void {
  g.x.grip = -1;
  g.x.turn = 0;
  mark(g.parts[TWIST], "ready");
}

/** Move through the twist mark and follow the arrow. Pausing on the route keeps the grip. */
export function stepRig(w: World, g: CookieRig, options: { practice?: boolean; assist?: boolean; lessonTurn?: boolean } = {}): boolean {
  if (g.x.done) return false;
  holdBrace(w, g, !!options.practice, !!options.assist);
  const player = active(w), mate = partnerOf(w), tip = g.parts[TWIST], end = g.parts[FINISH];
  const helping = options.lessonTurn && g.x.armed && readyHero(mate) &&
    g.x.grip !== player.id && (g.x.grip === mate.id || flatDist(player.pos, tip.pos) >= READY_R);
  const a = helping ? mate : player;
  if (helping && (g.x.brace === mate.id || g.x.brace === -1)) wedge(w, g);
  if (g.x.grip >= 0 && g.x.grip !== a.id) clearGrip(g);
  if (!readyHero(a) || g.x.brace === -1 || g.x.brace === a.id) return false;
  if (g.x.grip < 0 && flatDist(a.pos, tip.pos) < READY_R) {
    g.x.grip = a.id;
    mark(tip, "held");
    cookieEvent(w, "grip", tip.pos);
  }
  if (g.x.grip !== a.id || !g.x.reveal) return false;
  const signed = (a.pos[2] - tip.pos[2]) * g.x.dir, drift = Math.abs(a.pos[0] - tip.pos[0]);
  if (signed < -1.7 || signed > TURN_STEP + 2.45 || drift > 3.25) {
    if (signed < -1.7) cookieEvent(w, "wrong", a.pos);
    clearGrip(g);
    return false;
  }
  g.x.turn = clamp((signed - 0.18) / (TURN_STEP - 0.18), 0, 1);
  if (signed < 1.45 || flatDist(a.pos, end.pos) >= TURN_R) return false;
  finishTurn(w, g);
  return true;
}

export function finishTurn(w: World, g: CookieRig): void {
  g.x.turn = 1;
  g.x.done = 1;
  mark(g.parts[TWIST], "done");
  mark(g.parts[FINISH], "done");
  cookieEvent(w, "turn", g.parts[TWIST].pos);
}

export function stepParts(g: CookieRig): void {
  for (const p of g.parts) p.t += STEP;
  if (!g.x.done) mark(g.parts[FINISH], g.x.reveal ? "arrow" : "hidden");
}
