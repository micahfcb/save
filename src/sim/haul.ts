import { startSlam } from "./carry.ts";
import { calm } from "./crooks/state.ts";
import { headingOf } from "./math.ts";
import { goTo } from "./steer.ts";
import { flatDist, isLoose, say, setAct, units, type Body, type World } from "./world.ts";

/**
 * "Everybody, follow me!" When the player lets go of a lit throw, pals of the crowd take the other dizzy crooks near by
 * and bring them along, one pal for each. So it pays to knock over many first and then to throw one,
 * and the pals who joined in earlier waves clear whole groups. Each pays as much as the throw that called them. The five of the team are too busy for it.
 */
const NEAR = 14;
const SPEED = 11;

export function callHaul(w: World, thrower: Body, stars: number): void {
  for (const c of units(w)) {
    if (!isLoose(c) || flatDist(c.pos, thrower.pos) > NEAR || w.hauls.some((h) => h.crook === c.id)) continue;
    let pal: Body | undefined;
    let best = NEAR;
    for (const p of units(w)) {
      if (p.role !== "helper" || p.mind.team || p.act === "squashed" || p.act === "catchAndSlam" || w.hauls.some((h) => h.pal === p.id)) continue;
      const d = flatDist(p.pos, c.pos);
      if (d < best) {
        best = d;
        pal = p;
      }
    }
    if (!pal) return;
    // He hears them coming and stays down.
    c.dur = Math.max(c.dur, c.t + best / SPEED + 1);
    w.hauls.push({ pal: pal.id, crook: c.id, stars });
  }
}

export function stepHauls(w: World): void {
  for (let i = w.hauls.length - 1; i >= 0; i--) {
    const h = w.hauls[i];
    const p = w.byId.get(h.pal);
    const c = w.byId.get(h.crook);
    // The player was faster, or somebody squashed the pal.
    if (!p || !c || !isLoose(c) || p.act === "squashed") {
      w.hauls.splice(i, 1);
      continue;
    }
    if (!goTo(w, p, c.pos[0], c.pos[2], SPEED, 1.1)) {
      p.act = "move";
      continue;
    }
    w.hauls.splice(i, 1);
    p.heading = headingOf(c.pos[0] - p.pos[0], c.pos[2] - p.pos[2]);
    calm(w, c);
    setAct(c, "carried");
    c.carriedBy = p.id;
    p.carries = c.id;
    p.mind.b = h.stars;
    startSlam(w, p);
    say(w, { type: "grab", unit: p.id, victim: c.id });
  }
}
