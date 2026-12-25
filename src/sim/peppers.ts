import { STEP, type V3 } from "../contract.ts";
import { makeDizzy } from "./crooks/state.ts";
import { cast } from "./ground.ts";
import { dirX, dirZ, headingOf, hyp, wrap } from "./math.ts";
import { CROOK_R } from "./tuning.ts";
import { at, isAwake, say, units, type Body, type World } from "./world.ts";

/**
 * World 5: pepper plants. A kick picks a ripe pepper. In a wave it flies on and knocks down whoever is in its way, also one with a lid.
 * At the boss it flies into his mouth by itself, and a pepper that cannot reach him now only swings on its stem. So none is ever wasted.
 */
export const PEPPER = { grow: 8, speed: 15, far: 14, r: 0.5, hang: 1.1, most: 3, /** It bends to somebody so far beside the way of the ball. */ help: 0.35 };
/** What `state.peppers` holds. boss: it flies to him. fx, fz: from where, and gone: so far already. */
export type Pepper = { id: string; pos: V3; heading: number; boss: boolean; t: number; dur: number; fx: number; fz: number; gone: number; row: number };

const isPlant = (w: World, i: number) => w.spec.props[i].kind === "pepper";
export const ripe = (w: World, i: number) => isPlant(w, i) && w.grown[i] >= 1;
const flying = (w: World) => (w.state.peppers ?? []) as Pepper[];
/** A pepper is on its way to the boss. */
export const coming = (w: World) => flying(w).some((p) => p.boss);
/** Could a pepper from this plant fly to this place? */
export function freeWay(w: World, i: number, x: number, z: number): boolean {
  const p = w.spec.props[i].pos;
  const dx = x - p[0];
  const dz = z - p[2];
  const d = hyp(dx, dz) || 1;
  return d <= PEPPER.far && cast(w.ground, p[0], p[2], dx / d, dz / d, d, PEPPER.r - 0.1, "ball") >= d - 0.01;
}
/** The crook whom a pepper would meet that is kicked this way. */
function victim(w: World, i: number, h: number): Body | undefined {
  const p = w.spec.props[i].pos;
  let best = PEPPER.help;
  let found: Body | undefined;
  for (const u of units(w)) {
    if (!isAwake(u)) continue;
    const off = Math.abs(wrap(headingOf(u.pos[0] - p[0], u.pos[2] - p[2]) - h));
    if (off >= best || !freeWay(w, i, u.pos[0], u.pos[2])) continue;
    best = off;
    found = u;
  }
  return found;
}
/** Would a kick from (x, z) at this plant count now? Only then it gets the mark. */
export function pepperPays(w: World, i: number, x: number, z: number): boolean {
  if (!ripe(w, i) || flying(w).length >= PEPPER.most) return false;
  const p = w.spec.props[i].pos;
  if (w.state.phase === "wave") return victim(w, i, headingOf(p[0] - x, p[2] - z)) !== undefined;
  return w.state.phase === "boss" && !coming(w) && !!w.boss?.pepper?.open(w, i, x, z);
}

/** The ball has met a plant. True when a pepper flies off and the ball comes back. */
export function knock(w: World, i: number, dx: number, dz: number): boolean {
  if (!ripe(w, i)) return false;
  const p = w.spec.props[i];
  const wave = w.state.phase === "wave";
  let h = headingOf(dx, dz);
  const from = Math.max(1, w.kick.gone);
  if (flying(w).length >= PEPPER.most || (!wave && !pepperPays(w, i, p.pos[0] - dx * from, p.pos[2] - dz * from))) {
    // The ball flies on, so a plant never stands in the way of a good kick.
    if (w.swung !== w.kick.id) say(w, { type: "pepperSwing", id: p.id, pos: at(p.pos) });
    w.swung = w.kick.id;
    return false;
  }
  const to = wave ? victim(w, i, h)?.pos : w.boss!.pepper!.mouth(w);
  if (to) h = headingOf(to[0] - p.pos[0], to[2] - p.pos[2]);
  const f: Pepper = {
    id: p.id, pos: [p.pos[0], PEPPER.hang, p.pos[2]], heading: h, boss: !wave, t: 0, fx: p.pos[0], fz: p.pos[2], gone: 0, row: 0,
    dur: to ? Math.max(0.45, hyp(to[0] - p.pos[0], to[2] - p.pos[2]) / PEPPER.speed) : 0,
  };
  flying(w).push(f);
  w.grown[i] = 0;
  say(w, { type: "propOff", id: p.id, pos: at(p.pos) });
  return true;
}

export function stepPeppers(w: World): void {
  const s = w.state;
  if (!s.peppers) return;
  for (let i = 0; i < w.grown.length; i++) {
    if (!isPlant(w, i)) continue;
    if (w.grown[i] < 1) {
      w.grown[i] = Math.min(1, w.grown[i] + STEP / PEPPER.grow);
      if (w.grown[i] >= 1) say(w, { type: "propOn", id: w.spec.props[i].id, pos: at(w.spec.props[i].pos) });
    }
    s.props[i].on = w.grown[i] >= 1 ? 1 : 0;
    s.props[i].left = w.grown[i];
  }
  const list = flying(w);
  for (let i = list.length - 1; i >= 0; i--) if (list[i].boss ? toBoss(w, list[i]) : roll(w, list[i])) list.splice(i, 1);
}
/** In an arc into the mouth, wherever that is by now. True when it is over. */
function toBoss(w: World, p: Pepper): boolean {
  if (w.state.phase !== "boss" || !w.state.boss) return true;
  p.t += STEP;
  const k = Math.min(1, p.t / p.dur);
  const to = w.boss!.pepper!.mouth(w);
  p.heading = headingOf(to[0] - p.fx, to[2] - p.fz);
  p.pos[0] = p.fx + (to[0] - p.fx) * k;
  p.pos[1] = PEPPER.hang + (to[1] - PEPPER.hang) * k + Math.sin(k * Math.PI) * 0.9;
  p.pos[2] = p.fz + (to[2] - p.fz) * k;
  return k >= 1 && w.boss!.pepper!.taste(w);
}
/** Low over the ground, through everybody in its way. True when it is over. */
function roll(w: World, p: Pepper): boolean {
  const dx = dirX(p.heading);
  const dz = dirZ(p.heading);
  const want = Math.min(PEPPER.speed * STEP, PEPPER.far - p.gone);
  const go = cast(w.ground, p.pos[0], p.pos[2], dx, dz, want, PEPPER.r - 0.1, "ball");
  p.gone += go;
  p.pos[0] += dx * go;
  p.pos[1] += (0.7 - p.pos[1]) * 0.12;
  p.pos[2] += dz * go;
  for (const u of units(w)) {
    if (!isAwake(u) || hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) > CROOK_R + PEPPER.r) continue;
    p.row++;
    say(w, { type: "ballHit", unit: u.id, pos: at(u.pos), row: p.row });
    makeDizzy(w, u);
  }
  return go < want - 1e-9 || p.gone >= PEPPER.far - 1e-6;
}
