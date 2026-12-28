import type { BossSigns } from "./types.ts";
export const cammy:BossSigns={
  hints:{
    "cammy-wave":{line:"Light the path!",hand:"stick",arrow:"marker",high:1.1,done:["caught"]},
    "cammy-lamp":{line:"Find another shape!",hand:"stick",arrow:"marker",high:1.08,done:["lamp"]},
    "cammy-second":{line:"Light another lamp!",hand:"stick",arrow:"marker",high:1.13,done:["double"]},
    "cammy-shadow":{line:"Stand on the bow!",hand:"stick",arrow:"marker",high:1.15,done:["pin"]},
  },
  marks:{of:3,at:b=>b.x.pins??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"cammy-power",powerFilm:[],pictures:["cammy-1"],
};
