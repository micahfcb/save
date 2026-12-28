import { STEP } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { CART, CUSHION, TRACK_END, brakePoint, go, grabTrack, onTrack, railway, signal, stepWork, trackHint, trainEvent, useTrack, type Railway } from "../trackwork.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const lineOf = (w: World) => w.state.idea as Railway;
const CART_SPEED = 6.7;

const practice: WaveIdea = {
  start(w, wave) {
    const g = railway([wave - 1], wave === 3, true);
    g.x.caught = w.state.idea?.x.caught ?? 0;
    g.x.trip = 0;
    w.state.idea = g;
  },
  step(w) {
    const g = lineOf(w), cart = g.parts[CART], result = stepWork(w, g);
    if (cart.act === "pillow") {
      g.x.sink = Math.max(0, Math.sin(Math.PI * Math.min(1, cart.t / 0.92)) * 0.75);
      return;
    }
    if (cart.act === "brake" && result < 0) return;
    if (cart.act === "brake") {
      go(cart, "roll");
      signal(g, false);
      trainEvent(w, "run", cart.pos);
    }
    const end = brakePoint(g);
    g.x.rail = Math.min(end, g.x.rail + CART_SPEED * STEP);
    onTrack(cart, g.x.rail);
    if (g.x.need >= 0) {
      if (g.x.rail >= end) {
        go(cart, "brake");
        signal(g, true);
        trainEvent(w, "brake", cart.pos);
      }
      return;
    }
    if (g.x.trip < 2) {
      const close = units(w).find(c => isAwake(c) && flatDist(c.pos, cart.pos) < 2.2);
      if (close) {
        g.x.trip++;
        g.x.caught++;
        makeDizzy(w, close);
        trainEvent(w, "caught", close.pos);
      }
    }
    if (g.x.rail >= TRACK_END) {
      go(cart, "pillow");
      go(g.parts[CUSHION], "bounce", 0.92);
      trainEvent(w, "pillow", cart.pos);
    }
  },
  grab(x, z, reach, w) { return grabTrack(lineOf(w), x, z, reach); },
  posOf(w, id) { return lineOf(w).parts[-2 - id].pos; },
  pull(w, id) { return useTrack(w, lineOf(w), -2 - id); },
  hint(w) {
    const g = lineOf(w);
    if (g.x.held >= 0) return trackHint(g);
    if (g.x.caught >= 2 || w.state.phaseT < 1.5 || !units(w).some(c => isAwake(c))) return null;
    return trackHint(g);
  },
};

export const trainroom: LevelTable[] = [{ idea: practice, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
