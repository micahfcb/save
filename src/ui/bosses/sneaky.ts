import type { BossSigns } from "./types.ts";
export const sneaky: BossSigns = {
  hints: {
    "sneaky-wave": { line:"Light the stamp!", hand:"stick", arrow:"marker", high:.9, done:["light","caught"] },
    "sneaky-clue": { line:"Read the clue!", hand:"stick", arrow:"marker", high:2.26, done:["clue"] },
    "sneaky-review": { line:"Check the clue!", hand:"stick", arrow:"marker", high:2.26, done:["clue"] },
    "sneaky-compare": { line:"Follow matching tracks!", hand:"stick", done:["trace","peek","wrong"] },
  },
  marks:{ of:3, at:b=>b.stage }, deaf:b=>b.act!=="dizzy", seek:()=>null,
  tips:{}, power:"sneaky-power", powerFilm:[], pictures:["sneaky-1"],
};
