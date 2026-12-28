import type { BossSigns } from "./types.ts";

export const tenpin:BossSigns={
  hints:{
    "tenpin-wave":{line:"Run to the ring!",hand:"stick",arrow:"marker",high:.91,done:["caught"]},
    "tenpin-ball":{line:"Hold the ball!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.33,done:["lift"]},
    "tenpin-approach":{line:"Run to the ring!",hand:"hold",arrow:"marker",high:.89,done:["roll"]},
    "tenpin-release":{line:"Let go!",hand:"lift",arrow:"marker",high:1.11,done:["roll"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"tenpin-power",powerFilm:[],pictures:["tenpin-1"],
};
