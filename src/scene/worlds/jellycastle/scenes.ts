/** The museum photo and staged views of the rhythm cue, flight and crown contact. */
import { HOVER, type Boss, type GameState, type V3 } from "../../../contract.ts";
import { WOBBLE_CROWN, WOBBLE_ECHO, WOBBLE_JELLY, WOBBLE_KING } from "../../../worlds/jellycastle.ts";

type Make = (at: V3, heading: number) => GameState;
type Part = NonNullable<Boss["parts"]>[number];
const pad = (id: string, pos: V3, act: string): Part => ({ id, pos: [...pos], act, heading: Math.PI, t: 0.24, dur: 0 });
const crown: V3 = [WOBBLE_KING[0], WOBBLE_CROWN.y, WOBBLE_KING[2]];

function picture(make: Make, at: V3, act: string, chain: number, launch: number, y = 0): GameState {
  const s = make(at, launch || act === "crown-hit" ? 0.43 : 0.14), hero = s.units[0];
  s.phase = "boss";
  s.units = s.units.filter((u) => u.id === 1 || u.id === 2);
  s.units[1].pos = [WOBBLE_ECHO[0], HOVER, WOBBLE_ECHO[2]];
  hero.act = act === "crown-hit" ? "idle" : "bounce";
  const grade = act === "echo" ? 1 : 0, glow = !launch && !grade && act !== "crown-hit" ? 1 : 0;
  s.boss = {
    id: "wobble", pos: [...WOBBLE_KING], vel: [0, 0, 0], heading: Math.PI,
    stage: 3, act, size: 1, solid: 0, t: 0.22, dur: act === "crown-hit" ? 0.95 : 0.62,
    x: { chain, air: y, glow, grade, pulse: grade ? 0.64 : 0, copy: grade ? 0.68 : 0, launch, who: hero.id, fx: WOBBLE_JELLY[0], fz: WOBBLE_JELLY[2] },
    parts: [
      pad("main-jelly", WOBBLE_JELLY, glow ? "lit" : grade ? "squash" : "spring"),
      pad("echo-jelly", WOBBLE_ECHO, grade ? "spring" : "ready"),
      pad("crown", crown, act === "crown-hit" ? "hit" : launch ? "open" : "closed"),
      pad("reveal-0", [0, 1.1, 2.1], chain > 0 ? "lit" : "off"),
      pad("reveal-1", [0, 2.25, 0.15], chain > 1 ? "lit" : "off"),
      pad("reveal-2", [0, 3.4, -2.1], chain > 2 ? "lit" : "off"),
    ],
  };
  return s;
}

export const scenes: Record<string, (make: Make) => GameState> = {
  photo(make) {
    const s = make([0, HOVER, 14], 0.14);
    s.jail = { inside: 0, door: 0 };
    s.idea = {
      x: {},
      parts: [
        pad("jelly", [-3.45, 0.15, 3.5], "ready"), pad("jelly", [4.3, 0.15, 1.55], "ready"),
        pad("jelly", [0.2, 0.15, -5.55], "ready"), pad("jelly", [-5.8, 0.15, -6.1], "ready"),
      ],
    };
    return s;
  },
  wobbleCue: (make) => picture(make, [0, 3.1, 3.8], "ready", 2, 0, 0.52),
  wobbleEcho: (make) => picture(make, [0.25, HOVER, 3.61], "echo", 2, 0, 0.9),
  wobbleApex: (make) => picture(make, [0, 6.5, -1.56], "ready", 3, 1, 0.5),
  wobbleLanding: (make) => picture(make, crown, "crown-hit", 3, 0),
};
