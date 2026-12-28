import type { BossSigns } from "./types.ts";

const signal = (sign:string, line:string): BossSigns["hints"][string] => ({
  sign, line, high:1.6, low:true, arrow:"marker",
  hand: s => {
    const next = (s.boss ?? s.idea)?.x.next ?? -1;
    return next >= 0 && s.grabs === "grab" && s.grabTarget === -2-next ? "grab" : "stick";
  },
  done:["light"],
});
export const jumbo: BossSigns = {
  hints: {
    lamp: signal("lamp","Light the next lamp!"),
    relight: signal("relight","Light it again!"),
  },
  marks: { of:3, at:b => b.stage },
  deaf:b => b.act !== "dizzy",
  seek:b => b.act === "aim" ? {after:.1,hot:true} : {after:1},
  tips: { gust: [{pic:"marker",line:"Follow the runway!",sign:"lamp"},{pic:"marker",line:"Dodge the gust!",sign:"away"}] },
  power:"jumbo-power", powerFilm:[], pictures:["jumbo-1"],
};
