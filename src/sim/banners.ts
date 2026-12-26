import { STEP, type V3 } from "../contract.ts";
import { HANGS } from "../worlds/tapestry.ts";
import { makeDizzy, wake } from "./crooks/state.ts";
import type { WaveIdea } from "./levels/idea.ts";
import { hyp } from "./math.ts";
import { active, addUnit, at, flatDist, isAwake, say, units, type World } from "./world.ts";

/**
 * World "tapestry": six striped banners. A pull at the cord rolls one up, and whoever hides before it stands there and is seen.
 * `props` "banner-<i>": on 0 hangs down, 1 rolled up, in between for ROLL seconds. left 0 nobody, 1 a bad guy (his purple shoes peep out below), 2 King Stripes (his orange feet).
 */
export const ROLL = 0.45;
/** A cord right behind him counts as 1 + 2 times this as far. */
const BEHIND = 1.2;
/** Where each of them goes: 1 up. It is not in the state, because `on` tells it. */
const goals = new WeakMap<World, number[]>();
const goalsOf = (w: World): number[] => {
  let g = goals.get(w);
  if (!g) goals.set(w, (g = HANGS.map(() => 1)));
  return g;
};
export const hangs = (w: World, i: number) => goalsOf(w)[i] === 0;
export const downOnes = (w: World) => HANGS.map((_, i) => i).filter((i) => hangs(w, i));
export const roll = (w: World, i: number, up: boolean) => {
  goalsOf(w)[i] = up ? 1 : 0;
};
export function stepBanners(w: World): void {
  goalsOf(w).forEach((g, i) => {
    const p = w.state.props[i];
    p.on = Math.max(0, Math.min(1, p.on + (g ? STEP : -STEP) / ROLL));
  });
}
/** The cord that somebody at this place means: of the banner before which he stands. Between two of them the thumb chooses: what lies behind his back counts as further away. */
export function cordAt(w: World, x: number, z: number, reach: number): number | null {
  let best = Infinity;
  let found: number | null = null;
  const h0 = active(w).heading;
  HANGS.forEach((h, i) => {
    const dx = h.cord[0] - x;
    const dz = h.cord[2] - z;
    const far = hyp(dx, dz);
    if (!hangs(w, i) || far >= reach) return;
    const ahead = far > 0.3 ? (dx * Math.sin(h0) - dz * Math.cos(h0)) / far : 1;
    const d = Math.max(1, Math.min(far, hyp(h.stand[0] - x, h.stand[2] - z))) * (1 + BEHIND * (1 - ahead));
    if (d >= best) return;
    best = d;
    found = -2 - i;
  });
  return found;
}
export const cordOf = (id: number): V3 => HANGS[-2 - id].cord;

/** A bad guy who hid there comes out: dizzy when the cord was pulled, and otherwise by himself. */
export function tumble(w: World, i: number, dizzy: boolean): void {
  w.state.props[i].left = 0;
  // Nobody has counted him before.
  w.state.left++;
  const u = addUnit(w, "crook", "sneak", HANGS[i].stand[0], 0, HANGS[i].stand[2]);
  u.heading = HANGS[i].heading;
  if (dizzy) makeDizzy(w, u);
  else wake(w, u);
}

/** In the waves: so many banners hang down, and before so many of them somebody hides. */
const WAVES = [{ hang: 2, full: 1 }, { hang: 3, full: 2 }, { hang: 4, full: 2 }, { hang: 4, full: 2 }];
/** The first ones are the easiest to see from the start. */
const ORDER = [2, 3, 1, 4, 0, 5];
const TIME = { /** Then he comes out by himself. */ out: 28, giggle: 2.4, first: 1.5 };
/** So often he has to pull somebody out until the sign rests. */
const KNOWS = 2;

/** `state.idea.x`: found (how many were pulled out), giggle (seconds until the next one). */
export const banners: WaveIdea = {
  start(w, wave) {
    const found = w.state.idea?.x.found ?? 0;
    w.state.idea = { x: { found, giggle: 1 }, parts: [] };
    const { hang, full } = WAVES[Math.min(wave, WAVES.length) - 1];
    const on = ORDER.slice(0, hang);
    const free = on.filter((i) => flatDist(HANGS[i].stand, active(w).pos) > 4);
    HANGS.forEach((_, i) => {
      roll(w, i, !on.includes(i));
      w.state.props[i].left = 0;
    });
    for (let k = 0; k < full && free.length; k++) w.state.props[free.splice(Math.floor(w.rnd() * free.length), 1)[0]].left = 1;
  },
  step(w) {
    stepBanners(w);
    const x = w.state.idea!.x;
    const full = HANGS.map((_, i) => i).filter((i) => w.state.props[i].left === 1);
    if (!full.length) return;
    x.giggle -= STEP;
    if (x.giggle <= 0) {
      x.giggle = TIME.giggle;
      say(w, { type: "boss", what: "giggle", pos: at(HANGS[full[Math.floor(w.state.phaseT) % full.length]].stand), stage: 0 });
    }
    // Nobody has to look for the last one: when all others are gone he comes out by himself.
    const last = !units(w).some((u) => u.side === "crook" && (isAwake(u) || u.act === "dizzy" || u.act === "plop" || u.act === "stuck" || u.act === "flat"));
    if (last || w.state.phaseT > TIME.out) {
      roll(w, full[0], true);
      tumble(w, full[0], false);
    }
  },
  grab: (x, z, reach, w) => cordAt(w, x, z, reach),
  posOf: (_w, id) => cordOf(id),
  pull(w, id) {
    const i = -2 - id;
    roll(w, i, true);
    const full = w.state.props[i].left === 1;
    say(w, { type: "boss", what: full ? "found" : "empty", pos: at(HANGS[i].stand), stage: 0 });
    if (full) {
      w.state.idea!.x.found++;
      tumble(w, i, true);
    }
    return true;
  },
  hint(w) {
    if (w.state.idea!.x.found >= KNOWS || w.state.phaseT < TIME.first) return null;
    const a = active(w).pos;
    let best: number | null = null;
    HANGS.forEach((h, i) => {
      if (w.state.props[i].left === 1 && (best === null || flatDist(h.cord, a) < flatDist(HANGS[best].cord, a))) best = i;
    });
    return best === null ? null : { hint: "cord", at: HANGS[best].cord, first: flatDist(HANGS[best].cord, a) < 7 };
  },
};
