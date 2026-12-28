import type { BossSigns } from "./types.ts";

export const shuriken:BossSigns={
  hints:{
    "shuriken-wave":{line:"Run to a ring!",hand:"stick",arrow:"marker",high:.91,done:["caught"]},
    "shuriken-screen":{line:"Turn the screen!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.58,done:["turn"]},
    "shuriken-kick":{line:"Kick the star!",hand:s=>s.button==="kick"?"action":"stick",arrow:"marker",high:.48,done:["kick"]},
    "shuriken-wait":{line:"Wait for the door!",hand:()=>null,arrow:"marker",high:1.36,done:["kick"]},
  },
  marks:{of:3,at:b=>b.x.pins??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"shuriken-power",powerFilm:[],pictures:["shuriken-1"],
};
