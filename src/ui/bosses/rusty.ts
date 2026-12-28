import type { BossSigns } from "./types.ts";

export const rusty:BossSigns={
  hints:{
    "rusty-wave":{line:"Run to the ring!",hand:"stick",arrow:"marker",high:.8,done:["caught"]},
    "rusty-egg":{line:"Hold the egg!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:.99,done:["lift"]},
    "rusty-stone":{line:"Step on the stone!",hand:"hold",arrow:"marker",high:.72,done:["stone"]},
    "rusty-leaf":{line:"Hide by the leaf!",hand:"hold",arrow:"marker",high:1.45,done:["shelter"]},
    "rusty-still":{line:"Wait out the gust!",hand:"hold",arrow:"marker",high:1.35,done:["shelter"]},
    "rusty-nest":{line:"Carry it to Rusty!",hand:"hold",arrow:"marker",high:1.19,done:["bow"]},
    "rusty-wait":{line:"Wait for the bow!",hand:"hold",arrow:"marker",high:1.27,done:["offer"]},
    "rusty-roll":{line:"Let go gently!",hand:"lift",arrow:"marker",high:1.05,done:["return"]},
  },
  marks:{of:3,at:b=>b.x.saved??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"rusty-power",powerFilm:[],pictures:["rusty-1"],
};
