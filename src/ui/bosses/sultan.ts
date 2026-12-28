import type { BossSigns } from "./types.ts";
export const sultan:BossSigns={
  hints:{
    "sultan-wave":{line:"Sand to the square!",hand:"stick",arrow:"marker",high:1.4,done:["print"]},
    "sultan-bucket":{line:"Grab the pail!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.15,done:["bucket"]},
    "sultan-fill":{line:"Scoop the sand!",hand:"stick",arrow:"marker",high:1.05,done:["fill"]},
    "sultan-print":{line:"Stamp a wall!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.1,done:["print"]},
    "sultan-spade":{line:"Get the spade!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:2,done:["spade"]},
    "sultan-cut":{line:"Hold and dig!",hand:"hold",arrow:"marker",high:1,done:["cut"]},
    "sultan-shelter":{line:"Behind the wall!",hand:"stick",arrow:"marker",high:1,done:["wash"]},
  },
  marks:{of:3,at:b=>b.x.rounds??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"sultan-power",powerFilm:[],pictures:["sultan-1"],
};
