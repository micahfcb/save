import type { BossSigns } from "./types.ts";

const hints: BossSigns["hints"] = {};
for (const [i, name] of ["jaw", "rib", "femur", "tail"].entries()) {
  for (const fitting of [false,true]) {
    const id = -2-i-(fitting ? 4 : 0);
    hints[(fitting ? "fit-" : "bone-")+name] = {
      line:fitting ? "Match the shape!" : "Grab this fossil!", sign:name,
      high:fitting ? .85 : 1.5, low:true, arrow:"marker",
      hand:s => s.grabTarget === id ? "grab" : "stick",
      done:[fitting ? "fit" : "take"],
    };
  }
}
export const bones: BossSigns = {
  hints,
  marks:{ of:3, at:b=>b.stage },
  deaf:b=>b.act !== "dizzy",
  seek:b=>b.act === "rattle" ? {after:.1,hot:true} : {after:1},
  tips:{ shake:[{pic:"marker",line:"Match the shape!",sign:"jaw"},{pic:"marker",line:"Dodge the shake!",sign:"away"}] },
  power:"bones-power", powerFilm:[], pictures:["bones-1"],
};
