import type { BossSigns } from "./types.ts";

const rail = (sign:string, line:string, lay=false):BossSigns["hints"][string] => ({
  sign:lay ? "lay-"+sign : sign,line,hand:s=>s.grabTarget===-2-["straight","curve","bridge"].indexOf(sign)-(lay?3:0)?"grab":"stick",arrow:"marker",high:1.3,low:true,done:[lay?"laid":"take"],
});
export const choo:BossSigns={
  hints:{
    "track-straight":rail("straight","Grab straight track!"),
    "track-curve":rail("curve","Grab the curve!"),
    "track-bridge":rail("bridge","Grab the bridge!"),
    "lay-straight":rail("straight","Lay straight track!",true),
    "lay-curve":rail("curve","Lay the curve!",true),
    "lay-bridge":rail("bridge","Lay the bridge!",true),
  },
  marks:{of:3,at:b=>b.stage},
  deaf:b=>b.act!=="dizzy",
  seek:b=>b.act==="steam"?{after:.1,hot:true}:{after:1},
  tips:{steam:[{pic:"marker",line:"Leave the steam!",sign:"away"}]},
  power:"choo-power",powerFilm:[],pictures:["choo-1"],
};
