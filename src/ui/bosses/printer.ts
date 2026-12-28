/** Words and signs of Professor Print. The pictures: art/printer.tsx. Every colour has its own sign, so the sign always names the right spool. */
import type { Boss, GameState } from "../../contract.ts";
import type { BossSigns, OwnHint } from "./types.ts";

const COLORS = ["blue", "yellow", "pink"], grabs = (s: GameState) => (s.grabs === "grab" ? "grab" : null);
const each = (name: string, make: (color: string) => OwnHint) => Object.fromEntries(COLORS.map((c) => [name + c, make(c)]));
/** A ball does something to him then. While his lid is shut it opens the lid. */
const NOW = new Set(["noodle", "dizzy"]);
export const printer: BossSigns = {
  hints: {
    ...each("", (c) => ({ line: `Take the ${c} spool!`, sign: `take-${c}`, high: 2.9, arrow: `printer-${c}`, hand: grabs, done: ["spool"] })),
    ...each("feed-", (c) => ({ line: "Bring it to him!", sign: `feed-${c}`, high: 4.3, arrow: "printer-1", hand: "stick", done: ["load"] })),
    // The same in the waves: there it goes into a small printer.
    ...each("desk-", (c) => ({ line: "Into the little printer!", sign: `desk-${c}`, high: 3.6, arrow: "printer-desk", hand: "stick", done: ["load"] })),
    lid: { line: "Kick the lid open!", sign: "lid", high: 4.3, arrow: "printer-2", hand: (s) => (s.target === -1 ? "action" : null), done: ["lid"] },
  },
  film: { seconds: 6, line: "Bring another color!" },
  deaf: (b: Boss) => !NOW.has(b.act) && !b.x?.lid,
  seek: (b) => (b.act === "ribbon" ? { after: 0.1, hot: true } : { after: 1.6 }),
  tips: { ribbon: [{ pic: "marker", line: "Leave the red ground!", sign: "away" }, { pic: "printer-pink", line: "Bring another color!", sign: "feed-pink" }] },
  power: "printer-wall", powerFilm: ["printer-nozzle", "printer-fence"],
  pictures: [...COLORS.flatMap((c) => [`printer-${c}`, `printer-tied-${c}`, `printer-mess-${c}`]), "printer-whole", "printer-other", "printer-shut", "printer-desk", "printer-desk-other", "bed", "bed-gold", "ball", "lamine", "hand-open", "crook-sneak"],
};
