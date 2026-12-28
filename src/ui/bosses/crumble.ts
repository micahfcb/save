import type { BossSigns } from "./types.ts";

const walk=(sign:string,line:string):BossSigns["hints"][string]=>({
  sign,line,hand:"stick",arrow:"marker",high:1.5,low:true,
});
export const crumble:BossSigns={
  hints:{
    brace:walk("first","Stand on one side!"),
    "cookie-swap":{line:"Switch heroes!",hand:"swap",sign:"swap",high:1.5,done:["grip"]},
    twist:walk("other","Take the other side!"),
    yawn:{line:"Watch for the arrow!",sign:"other",high:1.6,done:["arrow"]},
    turn:{...walk("turn","Follow the arrow!"),part:s=>(s.boss??s.idea)?.x.turn??0},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:b=>b.act!=="dizzy",
  seek:b=>b.act==="warn"?{after:.1,hot:true}:{after:1},
  tips:{
    crumb:[{pic:"marker",line:"Switch heroes!",sign:"swap"},{pic:"marker",line:"Follow the arrow!",sign:"turn"}],
    milk:[{pic:"marker",line:"Dodge the milk!",sign:"away"}],
  },
  power:"crumble-power",powerFilm:[],pictures:["crumble-1"],
};
