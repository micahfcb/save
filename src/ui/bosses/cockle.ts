import type { BossSigns } from "./types.ts";
export const cockle:BossSigns={
  hints:{
    "cockle-wave":{line:"Herd the sheep!",hand:"stick",arrow:"marker",high:1.34,done:["herd","caught"]},
    "cockle-herd":{line:"Walk behind them!",hand:"stick",arrow:"marker",high:.83,done:["herd","pen"]},
    "cockle-gate":{line:"Swap to guard!",hand:"swap",arrow:"marker",high:1.24,done:["gate","swap"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"cockle-power",powerFilm:[],pictures:["cockle-1"],
};
