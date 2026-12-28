import type { BossSigns } from "./types.ts";

export const merry:BossSigns={
  hints:{
    "merry-wave":{line:"Catch a ride!",hand:"stick",arrow:"marker",high:1.08,done:["caught"]},
    "merry-board":{line:"Find the saddle!",hand:"stick",arrow:"marker",high:1.27,done:["board"]},
    "merry-wait":{line:"Watch the gate!",arrow:"marker",high:1.37,done:["open"]},
    "merry-cross":{line:"Cross the bridge!",hand:"stick",arrow:"marker",high:1.18,done:["transfer"]},
    "merry-key":{line:"Grab the key!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.32,done:["key"]},
    "merry-pull":{line:"Pull it out!",hand:"hold",arrow:"marker",high:1.11,done:["spring"]},
  },
  marks:{of:3,at:b=>b.x.rounds??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"merry-power",powerFilm:[],pictures:["merry-1"],
};
