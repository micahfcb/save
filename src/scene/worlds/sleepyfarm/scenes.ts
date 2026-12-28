/** The museum photo includes the rooster in the finished pasture. */
import type { GameState, V3 } from "../../../contract.ts";

type Make = (at: V3, heading: number) => GameState;

export const scenes: Record<string, (make: Make) => GameState> = {
  photo(make) {
    const state = make([0, 0, 10], 0);
    state.phase = "boss";
    state.boss = {
      id: "cockle", pos: [.4, 0, 2], vel: [0, 0, 0], heading: Math.PI - .18,
      stage: 3, act: "strut", t: .61, dur: 2, size: 1.37, solid: 0, x: {}, parts: [],
    };
    state.jail.door = 0;
    state.jail.inside = 0;
    return state;
  },
};
