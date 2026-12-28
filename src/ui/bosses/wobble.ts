import type { BossSigns } from "./types.ts";

// Drive the shoe from the real flight so a paused or slow frame cannot suggest a false beat.
const height:NonNullable<BossSigns["hints"][string]["part"]>=s=>{
  const k=s.boss?.x.air??0;
  return 4*k*(1-k);
};
export const wobble:BossSigns={
  hints:{
    "wobble-spring":{line:"Lead them onto jelly!",hand:"stick",sign:"bounce",arrow:"marker",low:true,high:1,done:["spring"]},
    "wobble-pad":{line:"Stand on the jelly!",hand:"stick",sign:"bounce",part:height,arrow:"marker",low:true,high:.3,done:["hop"]},
    "wobble-wait":{line:"Watch the jelly!",sign:"bounce",part:height,high:1.65,done:["cue"]},
    "wobble-bounce":{line:"Tap on the glow!",sign:"bounce",part:height,hand:"action",high:1.5,done:["bounce"]},
    "wobble-crown":{line:"Up to the crown!",sign:"crown",part:height,high:2.2,done:["crown"]},
    "wobble-echo":{line:"Bounce together!",sign:"bounce",part:height,high:1.7,done:["echo"]},
  },
  marks:{of:3,at:b=>b.stage},
  actionIcon:b=>["dizzy","carried","flying","jailed"].includes(b.act)?undefined:"wobble-power",
  deaf:b=>!b.x.glow,
  seek:b=>b.x.m0?{after:.15,hot:true}:null,
  tips:{splash:[{line:"Dodge the splash!",pic:"marker",sign:"away"},{line:"Bounce on the glow!",pic:"marker",sign:"bounce"}]},
  power:"wobble-power",powerFilm:[],pictures:["wobble-1","wobble-power"],
};
