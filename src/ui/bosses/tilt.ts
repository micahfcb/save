import type { BossSigns } from "./types.ts";

const pad=(sign:string,line:string):BossSigns["hints"][string]=>({
  sign,line,arrow:"marker",low:true,hand:"stick",high:1.3,done:["arm","flip","sink"],
});
export const tilt:BossSigns={
  hints:{
    settle:{sign:"settle",line:"Stop on the pad!",low:true,high:1.3,done:["arm","flip"]},
    star:pad("star","Stand on the star!"),
    bolt:pad("bolt","Find the lightning bolt!"),
    crescent:pad("crescent","Stand on the moon!"),
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.x.m0?{after:.15,hot:true}:null,
  tips:{bump:[{line:"Match the lights!",pic:"marker",sign:"jackpot"},{line:"Step on the match!",pic:"marker",sign:"jackpot"}]},
  power:"tilt-power",powerFilm:[],pictures:["tilt-1"],
};
