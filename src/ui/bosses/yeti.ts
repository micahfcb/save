import type { BossSigns } from "./types.ts";
export const yeti: BossSigns = {
  hints:{
    "ice-wave":{line:"Slide the ice!",hand:"stick",arrow:"marker",high:.81,done:["slide","caught"]},
    "ice-line":{line:"Get behind it!",hand:"stick",arrow:"marker",high:.26,done:["line","slide"]},
    "ice-push":{line:"Push the block!",hand:"stick",arrow:"marker",high:1.92,done:["slide","park"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",
  seek:()=>null,tips:{},power:"yeti-power",powerFilm:[],pictures:["yeti-1"],
};
