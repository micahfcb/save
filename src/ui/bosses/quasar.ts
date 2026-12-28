import type { GameState } from "../../contract.ts";
import { LANE, ORBITS, PUSH } from "../../sim/bosses/quasar-planets.ts";
import type { BossSigns, OwnHint } from "./types.ts";

/** How far the planet of the sign has come on its way, 0 to 1. */
const half = Math.PI, way = (s: GameState): number => {
  const x = s.boss ? s.boss.x : s.idea?.x, i = s.boss ? x?.pick ?? -1 : 1; if (!x || i < 0 || !ORBITS[i]) return 0;
  const off = Math.abs(((x.cup - (x[`a${i}`] ?? 0) + half * 3) % (half * 2)) - half); return Math.max(0, Math.min(1, 1 - off / 2.2));
};
export const quasar: BossSigns = {
  hints: {
    ...Object.fromEntries(["pink", "blue", "green"].flatMap((name, i) => [
      [PUSH[i], { line: "Push the planet!", sign: PUSH[i], high: 2.6, arrow: `quasar-${name}`, hand: "stick", done: ["roll"] } satisfies OwnHint],
      [LANE[i], { line: "Follow the arrows!", sign: LANE[i], high: 2.4, arrow: `quasar-${name}`, hand: "stick", part: way, done: ["home", "chime"] } satisfies OwnHint],
    ])),
  },
  film: { seconds: 6, line: "Block all the light!" },
  deaf: (b) => b.act !== "woozy",
  seek: (b) => (b.act === "woozy" ? { after: 0.1 } : { after: 1.2 }),
  tips: {
    beam: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "quasar-blue", line: "Hide behind a planet!", sign: "pushBlue" }],
    comet: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }],
  },
  power: "quasar-power",
  powerFilm: ["quasar-beam"],
  pictures: ["quasar-shine", "quasar-fear", "quasar-pink", "quasar-blue", "quasar-green", "bed", "bed-gold", "hand", "beads-off", "beads-on", "quasar-1", "quasar-dizzy", "lamine", "crook-sneak", "star-on"],
};
