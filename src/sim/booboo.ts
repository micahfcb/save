import { STEP, type Boss, type V3 } from "../contract.ts";
import { PLASTERS, SHAPES } from "../worlds/booclinic.ts";
import { dirX, dirZ, headingOf, hyp } from "./math.ts";
import { active, at, say, type World } from "./world.ts";

type Part = NonNullable<Boss["parts"]>[number];
export type Clinic = { parts: Part[]; x: Record<string, number> };

const PLASTER = { reach: 1.7, take: 0.24, fly: 0.50, back: 0.48 };
export const shapesOf = () => SHAPES.map((shape, i): Part => ({ id: `plaster-${shape}`, pos: at(PLASTERS[i]), heading: 0, act: "ready", t: 0, dur: 0 }));
export const boxX = () => ({ sent: -1, fromX: 0, fromY: 0, fromZ: 0, thrower: -1, correct: 0 });
export function go(st: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  st.act = act;
  st.t = 0;
  st.dur = dur;
}
export const indexOfPlaster = (id: number) => -2 - id;
export const what = (w: World, name: string, pos: V3): void => say(w, { type: "boss", what: name, pos: at(pos), stage: w.state.boss?.stage ?? 0 });

/** The nearest loose plaster gets the Grab button when the hero is beside it. */
export function onMat(box: Clinic, x: number, z: number, reach: number): number | null {
  if (box.x.sent >= 0) return null;
  let best = Math.min(reach, PLASTER.reach), id: number | null = null;
  for (let i = 0; i < SHAPES.length; i++) {
    const p = box.parts[i];
    const d = hyp(p.pos[0] - x, p.pos[2] - z);
    if (p.act !== "ready" || d >= best) continue;
    best = d;
    id = -2 - i;
  }
  return id;
}

function origin(box: Clinic, p: V3): void {
  [box.x.fromX, box.x.fromY, box.x.fromZ] = p;
}

/** Grab is contextual here: he lifts this plaster and gives it a short underhand toss. */
export function tossPlaster(w: World, box: Clinic, index: number, target: V3, by = active(w).id): boolean {
  const p = box.parts[index];
  if (box.x.sent >= 0 || p?.act !== "ready") return false;
  box.x.sent = index;
  box.x.thrower = by;
  origin(box, p.pos);
  p.heading = headingOf(target[0] - p.pos[0], target[2] - p.pos[2]);
  const thrower = w.byId.get(by);
  if (thrower) thrower.heading = p.heading;
  go(p, "take", PLASTER.take);
  what(w, "take", p.pos);
  return true;
}

/** Returns the shape index only at contact. The actor or target may move during the arc. */
export function movePlaster(w: World, box: Clinic, target: V3): number {
  const i = box.x.sent;
  if (i < 0) return -1;
  const p = box.parts[i];
  p.t += STEP;
  const k = Math.min(1, p.t / p.dur);
  let to = target, arc = 0;
  if (p.act === "take") {
    const u = w.byId.get(box.x.thrower), h = p.heading;
    to = u
      ? [u.pos[0] + dirX(h) * 0.3, u.pos[1] + 1.35, u.pos[2] + dirZ(h) * 0.3]
      : [p.pos[0], 1.35, p.pos[2]];
  } else if (p.act === "fly") {
    arc = Math.sin(k * Math.PI) * 1.15;
  } else if (p.act === "back") {
    to = PLASTERS[i];
    arc = Math.sin(k * Math.PI) * 0.8;
  }
  const { fromX, fromY, fromZ } = box.x;
  p.pos[0] = fromX + (to[0] - fromX) * k;
  p.pos[1] = fromY + (to[1] - fromY) * k + arc;
  p.pos[2] = fromZ + (to[2] - fromZ) * k;
  if (k < 1) return -1;
  if (p.act === "take") {
    origin(box, p.pos);
    go(p, "fly", PLASTER.fly);
    what(w, "throw", p.pos);
    return -1;
  }
  if (p.act === "fly") return i;

  go(p, "ready");
  box.x.sent = -1;
  return -1;
}

/** Once a plaster has landed, its box sends another copy to the same mat. */
export function returnPlaster(box: Clinic): void {
  const p = box.parts[box.x.sent];
  origin(box, p.pos);
  go(p, "back", PLASTER.back);
}
