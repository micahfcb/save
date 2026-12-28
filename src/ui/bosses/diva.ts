import type { BossSigns } from "./types.ts";

export const diva:BossSigns={
  hints:{
    "diva-wave":{line:"Find the bird!",hand:"stick",arrow:"marker",high:1,done:["caught"]},
    "diva-leaf":{line:"Check the leaves!",hand:"stick",arrow:"marker",high:1.04,done:["join"]},
    "diva-perch":{line:"Match the crest!",hand:"stick",arrow:"marker",high:1.08,done:["perch"]},
    "diva-beat":{line:"Step on the beat!",hand:"stick",arrow:"marker",high:.89,done:["beat"]},
    "diva-lost":{line:"Bring them back!",hand:"stick",arrow:"marker",high:1.13,done:["join"]},
  },
  marks:{of:3,at:b=>b.x.rounds??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"diva-power",powerFilm:[],pictures:["diva-1"],
};
