import type { BossSigns } from "./types.ts";
export const shaky:BossSigns={
  hints:{
    "shaky-wave":{line:"Share a shake!",hand:"stick",arrow:"marker",high:.96,done:["pickup","spill","caught"]},
    "shaky-treat":{line:"Pick a shake!",hand:"stick",arrow:"marker",high:1.12,done:["pickup"]},
    "shaky-feed":{line:"Find their color!",hand:"stick",arrow:"marker",high:1.97,done:["serve"]},
    "shaky-tray":{line:"Lead them aboard!",hand:"stick",arrow:"marker",high:1.26,done:["seat"]},
    "shaky-hop":{line:"Hop on red!",hand:"stick",arrow:"marker",high:.74,done:["hop","launch"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"shaky-power",powerFilm:[],pictures:["shaky-1"],
};
