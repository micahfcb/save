import type { BossSigns } from "./types.ts";

export const rook:BossSigns={
  hints:{
    "rook-line":{line:"Line up!",hand:s=>s.grabTarget===-6?"grab":"stick",low:true,sign:"slide",high:.6,arrow:"marker",done:["roll","splash"]},
    "rook-knight":{line:"Hop the horse!",hand:s=>s.grabTarget===-7?"grab":"stick",low:true,sign:"choose",high:.7,arrow:"marker",done:["hop"]},
    "rook-hedge":{line:"Move the bush!",hand:s=>s.grabTarget===-8?"grab":"stick",low:true,sign:"choose",high:.7,arrow:"marker",done:["hedge"]},
    "rook-wave":{line:"Roll this way!",hand:"stick",sign:"slide",low:true,high:.85,arrow:"marker",done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:()=>true,
  seek:b=>b.act==="think"?{after:.24}:null,tips:{},
  power:"rook-power",powerFilm:[],pictures:["rook-1"],
};
