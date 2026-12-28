import type { Boss, GameState, V3 } from "../../../contract.ts";
import { blank, outline, waveOutline } from "../../../sim/bosses/inky-dots.ts";

type Make = (at: V3, heading: number) => GameState;

function demo(make: Make, shape: number, act: Boss["act"], t: number, count: number): GameState {
  const state = make([1.2, .9, 10.5], 0), parts = outline(shape);
  for (let i = 0; i < parts.length; i++) {
    parts[i].act = i < count ? "lit" : i === count ? "next" : "wait";
    parts[i].t = 1;
  }
  state.phase = "boss";
  state.units = state.units.filter((u) => u.side === "hero");
  state.units[1].pos = [3.8, .9, 5.9];
  state.boss = { id: "inky", stage: (shape + 1) as Boss["stage"], act, t, dur: act === "cast" ? .95 : 7.2, pos: [.1, shape === 2 && act === "cast" ? 2 : 0, -1.2], vel: [0, 0, 0], size: 1, heading: Math.PI + .18, solid: 0, x: { ...blank(shape), draw: count }, parts };
  return state;
}

export const scenes: Record<string, (make: Make) => GameState> = {

  photo(make) {
    const state = make([.5, .9, 13], 0), parts = waveOutline(1);
    for (const dot of parts) Object.assign(dot, { t: 1, act: "lit" });
    state.jail.door = 0;
    state.jail.inside = 0;
    state.idea = { x: { ...blank(3), draw: parts.length, flash: .53 }, parts };
    return state;
  },
  inkDots: (make) => demo(make, 0, "draw", 2, 2),
  inkUmbrella: (make) => demo(make, 0, "cast", .65, 4),
  inkAnvil: (make) => demo(make, 1, "cast", .54, 5),
  inkTrampoline: (make) => demo(make, 2, "cast", .54, 6),
  inkWave(make) {
    const state = make([.5, .9, 13], 0), parts = waveOutline(1);
    for (const dot of parts) Object.assign(dot, { t: .45, act: "lit" });
    state.idea = { x: { ...blank(3), draw: parts.length, flash: .64 }, parts };
    return state;
  },
};
