/** What the display says and shows about the Big Bang and his white nothing. The pictures without words are in art/bigbang.tsx. */
import type { BossSigns } from "./types.ts";

const wiped = (b: { x: Record<string, number> }) => (b.x.rub0 + b.x.rub1 + b.x.rub2) / 3;
export const bigbang: BossSigns = {
  hints: {
    seed: { line: "Kick the star ball!", sign: "seed", high: 1.6, arrow: "bang-seed", hand: (s) => (s.target !== null && s.target <= -2 ? "action" : null), done: ["pop"] },
    lamp: { line: "Light both lanterns!", sign: "lamp", high: 3.7, arrow: "bang-lamp", hand: (s) => (s.target !== null && s.target <= -2 ? "action" : null), done: ["caught"], lasts: () => true },
    card: { line: "Pull the red tab!", sign: "card", low: true, arrow: "bang-tab", hand: (s) => (s.grabs === "grab" ? "grab" : "stick"), done: ["tab"], lasts: (s) => s.boss?.act === "pose" },
    wipe: { line: "Run over the scribble!", sign: "wipe", low: true, arrow: "bang-star", hand: "stick", done: ["star"], part: (s) => (s.boss ? wiped(s.boss) : 0), lasts: () => true },
    push: { line: "Kick the air out!", sign: "push", high: 5.4, arrow: "bang-full", hand: (s) => (s.target !== null && s.target <= -1 ? "action" : null), done: ["puff"], lasts: () => true },
  },
  film: { seconds: 6.4, line: "Light both lanterns!" },
  // Three rounds, and in the end he is as large as a house.
  marks: { of: 4, at: (b) => b.stage + (b.x.air > 0 || b.act === "huge" || b.act === "puff" || (b.stage === 3 && ["dizzy", "carried", "flying", "jailed"].includes(b.act)) ? 1 : 0) },
  deaf: (b) => !(b.act === "stun" || b.act === "huge"),
  seek: (b) => (b.act === "breathe" || b.act === "crouch" ? { after: 0.1, hot: true } : b.act === "stun" || b.act === "huge" ? { after: 0.4 } : { after: 1.6 }),
  tips: {
    shout: [{ pic: "bang-him", line: "He takes a breath!", sign: "loud" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }],
    thud: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }],
  },
  power: "bigbang-power", powerFilm: ["hero-bigbang"],
  pictures: ["bang-him", "bang-full", "bang-dark", "bang-lamp", "bang-card", "bang-tab", "bang-seed", "bang-star", "bang-black", "bigbang-dizzy"],
};
