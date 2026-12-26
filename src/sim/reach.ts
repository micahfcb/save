import { thingsOf } from "./levels/idea.ts";
import { STEP } from "../contract.ts";
import { grab } from "./carry.ts";
import { cast } from "./ground.ts";
import { headingOf, hyp } from "./math.ts";
import { pullTab, tabPays } from "./props.ts";
import { HERO } from "./tuning.ts";
import { walk } from "./units.ts";
import { BOSS, active, flatDist, isLoose, say, setAct, units, type Body, type World } from "./world.ts";

/** The grab button: whom or what it would take, and the dart to him. The hero needs to stand near, but not to steer or to look there. */

const found: { id: number | null; prop: number } = { id: null, prop: -1 };

function free(w: World, u: Body, x: number, z: number, near: number): boolean {
  const dx = x - u.pos[0];
  const dz = z - u.pos[2];
  const d = hyp(dx, dz);
  return d <= near || cast(w.ground, u.pos[0], u.pos[2], dx / d, dz / d, d - near, 0.5, "walk") >= d - near - 0.01;
}
/** Somebody who lies there always comes before a tab. Between a tab and a flag or a thread of a boss the nearer one wins. */
export function takes(w: World, u: Body): typeof found {
  found.id = null;
  found.prop = -1;
  let best = Infinity;
  const bend = HERO.grabReach + 0.3 * Math.max(0, w.tune.ease);
  for (const c of units(w)) {
    if (!isLoose(c)) continue;
    const d = flatDist(c.pos, u.pos);
    if (d > HERO.dart || d >= best || !free(w, u, c.pos[0], c.pos[2], bend)) continue;
    best = d;
    found.id = c.id;
  }
  const things = thingsOf(w);
  if (things?.grab) {
    const id = things.grab(u.pos[0], u.pos[2], HERO.dart + (w.state.boss?.act === "dizzy" ? HERO.bossReach : 0), w);
    if (id !== null) {
      const p = things.posOf!(w, id);
      const d = flatDist(p, u.pos) - (id === BOSS ? HERO.bossReach : 0);
      if (d < best && free(w, u, p[0], p[2], bend + HERO.bossReach)) {
        best = d;
        found.id = id;
      }
    }
  }
  // Only a flag or a thread of a boss is no more than a tab.
  if (found.id !== null && found.id >= BOSS) return found;
  for (let i = 0; i < w.spec.props.length; i++) {
    const p = w.spec.props[i];
    if (p.kind !== "tab" || (w.state.boss && w.boss?.fixed?.(w, i))) continue;
    const d = hyp(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]);
    // From farther away only when a pull hits somebody. In vain he can pull twice, until he goes away.
    if (d >= best || (!tabPays(w, i) && (d >= p.r || w.pulls > 1)) || (d >= p.r && (d > HERO.dart || !free(w, u, p.pos[0], p.pos[2], p.r)))) continue;
    best = d;
    found.prop = i;
    found.id = null;
  }
  return found;
}

/** Begins: right here, or with a dart. */
export function take(w: World, u: Body, id: number | null, prop: number): void {
  const p = placeOf(w, id, prop);
  const d = hyp(p[0] - u.pos[0], p[2] - u.pos[2]);
  w.dart.id = id;
  w.dart.prop = prop;
  w.dart.left = d / HERO.dartSpeed + 0.2;
  setAct(u, "grab", w.dart.left + 0.1);
  // He does not get up in the last moment.
  const c = id !== null && id > 0 ? w.byId.get(id)! : undefined;
  if (c) c.dur = Math.max(c.dur, c.t + w.dart.left + 0.1);
  stepDart(w, u);
}
const placeOf = (w: World, id: number | null, prop: number) => (id === null ? w.spec.props[prop].pos : id < 0 ? thingsOf(w)?.posOf?.(w, id) ?? active(w).pos : w.byId.get(id)!.pos);
const near = (w: World, u: Body, id: number | null, prop: number) =>
  hyp(placeOf(w, id, prop)[0] - u.pos[0], placeOf(w, id, prop)[2] - u.pos[2]) <= (id === null ? w.spec.props[prop].r : HERO.grabReach + (id === BOSS ? HERO.bossReach : 0));

/** One step of the dart. The stick does nothing in it. */
export function stepDart(w: World, u: Body): void {
  const { id, prop } = w.dart;
  if (u.act !== "grab") {
    w.dart.left = 0;
    return;
  }
  if (near(w, u, id, prop)) {
    w.dart.left = 0;
    u.mind.vx = u.mind.vz = 0;
    if (id === null) {
      setAct(u, "grab", HERO.grabTime);
      pullTab(w, prop);
    } else if (id < 0 ? thingsOf(w)?.grab?.(u.pos[0], u.pos[2], HERO.grabReach + HERO.bossReach + 0.5, w) === id : isLoose(w.byId.get(id)!)) grab(w, u, id);
    else miss(w, u);
    return;
  }
  const p = placeOf(w, id, prop);
  const dx = p[0] - u.pos[0];
  const dz = p[2] - u.pos[2];
  const d = hyp(dx, dz);
  u.heading = headingOf(dx, dz);
  walk(w, u, dx / d, dz / d, HERO.dartSpeed, 1e4);
  w.dart.left -= STEP;
  if (w.dart.left > 0) return;
  u.mind.vx = u.mind.vz = 0;
  miss(w, u);
}
/** Into the empty air. */
export function miss(w: World, u: Body): void {
  setAct(u, "grab", HERO.grabTime * 0.7);
  say(w, { type: "refused", why: "nobody" });
}
