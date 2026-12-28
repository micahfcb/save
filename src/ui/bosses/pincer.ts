import type { BossSigns } from "./types.ts";

const clue = (sign:string,line:string):BossSigns["hints"][string] => ({
  sign,line,hand:"stick",arrow:"marker",low:true,high:1.5,done:["clue"],
});
export const pincer:BossSigns={
  hints:{
    map:{line:"Read the map!",sign:"map",arrow:"marker",high:1.5,hand:s=>s.grabTarget===-2?"grab":"stick",done:["read"]},
    palm:clue("palm","Find the palm!"),
    rock:clue("rock","Find the rock!"),
    shell:clue("shell","Find the shell!"),
    cross:{sign:"cross",line:"Dig where lines cross!",hand:s=>(s.grabTarget??0)<=-6?"grab":"stick",done:["dig"]},
    dig:{sign:"dig",line:"Dig here!",arrow:"marker",low:true,high:1.1,hand:s=>(s.grabTarget??0)<=-6?"grab":"stick",done:["found"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.act==="warn"?{after:.1,hot:true}:null,
  tips:{cutlass:[{pic:"marker",line:"Dodge the sword!",sign:"away"},{pic:"marker",line:"Dig where lines cross!",sign:"cross"}]},
  power:"pincer-power",powerFilm:[],pictures:["pincer-1"],
};
