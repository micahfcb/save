import type { BossSigns } from "./types.ts";
export const grumble: BossSigns = {
  hints:{
    "grumble-wave":{line:"Use the pillows!",hand:"stick",arrow:"marker",high:.55,done:["hop","caught"]},
    "grumble-hop":{line:"Hop across!",hand:"stick",arrow:"marker",high:.53,done:["hop","land"]},
    "grumble-roll":{line:"Roll the cork!",hand:"stick",arrow:"marker",high:1.16,done:["roll","plug"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",
  seek:()=>null,tips:{},power:"grumble-power",powerFilm:[],pictures:["grumble-1"],
};
