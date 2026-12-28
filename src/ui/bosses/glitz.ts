/** Words and signs of Madame Glitz and her Glitter Palace, also of its waves. The pictures: art/glitz.tsx. */
import type { BossSigns } from "./types.ts";

const SPOT = { pic: "glitz-spot", line: "Dance in the light!", sign: "light" };
export const glitz: BossSigns = {
  hints: {
    light: { line: "Dance in the light!", sign: "light", high: 0.3, arrow: "glitz-spot", hand: () => "stick", done: ["join"] },
    stay: { line: "Stay in the light!", done: ["twirl", "party"] },
  },
  // Kicks at her are in vain while she dances.
  deaf: (b) => b.act !== "woozy" && b.act !== "dizzy",
  seek: (b) => (b.act === "strike" ? { after: 0.1, hot: true } : b.act === "woozy" ? { after: 0.3 } : { after: 6 }),
  tips: { mirror: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, SPOT] },
  power: "glitz-power", powerFilm: ["glitz-power"],
  pictures: ["glitz-spot", "glitz-star", "glitz-power"],
};
