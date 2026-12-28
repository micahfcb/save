import type { BossSigns } from "./types.ts";
export const dom:BossSigns={
  hints:{
    "dom-wave":{line:"Start the line!",hand:"stick",arrow:"marker",high:1.86,done:["caught"]},
    "dom-take":{line:"Grab a domino!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:2.17,done:["take"]},
    "dom-place":{line:"Fill the gap!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.02,done:["place"]},
    "dom-clear":{line:"Kick the guard!",hand:s=>s.button==="kick"&&s.target===s.boss?.x.guard?"action":"stick",arrow:"marker",high:1.94,done:["clear"]},
    "dom-start":{line:"Push the first!",hand:s=>s.button==="kick"&&s.target!==null?"action":"stick",arrow:"marker",high:2.15,done:["start"]},
    "dom-pivot":{line:"Turn the track!",hand:s=>s.button==="kick"&&s.target!==null?"action":"stick",arrow:"marker",high:1.23,done:["turn"]},
  },
  marks:{of:3,at:b=>b.x.strikes??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"dom-power",powerFilm:[],pictures:["dom-1"],
};
