import type { BossSigns } from "./types.ts";

const stomp:BossSigns["hints"][string]["hand"]=s=>(s.target??0)<=-4?"action":"stick";
export const splinter:BossSigns={
  hints:{
    "splinter-lead":{line:"Lead him here!",hand:"stick",sign:"tilt",low:true,high:.8,arrow:"marker",done:["mount","lift"]},
    "splinter-peg":{line:"Stomp the peg!",hand:stomp,sign:"peg",high:3.85,arrow:"marker",done:["stomp","seat"]},
    "splinter-set":{line:"Hold still here!",sign:"still",hand:()=>null,high:3.85,low:true,arrow:"marker",done:["stomp","seat"]},
    "splinter-bent":{line:"Straighten that peg!",hand:stomp,sign:"straight",high:3.85,arrow:"marker",done:["stomp","straight"]},
    "splinter-wave":{line:"Use the wood curls!",hand:"stick",sign:"tilt",low:true,high:.9,arrow:"marker",done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},
  actionIcon:b=>["dizzy","carried","flying","jailed"].includes(b.act)?undefined:"splinter-power",
  deaf:b=>b.act!=="balance",
  seek:b=>b.x.m0?{after:.18,hot:true}:null,
  tips:{clack:[{line:"Dodge the sawdust!",pic:"marker",sign:"away"},{line:"Stomp a peg!",pic:"marker",sign:"peg"}]},
  power:"splinter-power",powerFilm:[],pictures:["splinter-1"],
};
